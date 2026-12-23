// ==========================================
// 1. IMPORTS
// ==========================================
import AccessRequest from "../models/AccessRequest.js";
import Download from "../models/Download.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { verifySmtpConnection } from "./emailService.js";

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getAdminStats() {
  const [
    totalProjects,
    activeProjects,
    totalStudents,
    totalDownloads,
    requestsByStatus,
    projectsByCourse,
  ] = await Promise.all([
    Project.countDocuments({}),
    Project.countDocuments({ isActive: true, published: true }),
    User.countDocuments({ role: "Student" }),
    Download.countDocuments({}),
    AccessRequest.aggregate([
      { $match: { status: { $ne: "Draft" } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Project.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$course", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const statusCounts = {
    Pending: 0,
    Approved: 0,
    Rejected: 0,
    Delivered: 0,
  };

  for (const row of requestsByStatus) {
    statusCounts[row._id] = row.count;
  }

  const totalRequests =
    statusCounts.Pending +
    statusCounts.Approved +
    statusCounts.Rejected +
    statusCounts.Delivered;

  return {
    projects: {
      total: totalProjects,
      active: activeProjects,
    },
    students: {
      total: totalStudents,
    },
    downloads: {
      total: totalDownloads,
    },
    requests: {
      total: totalRequests,
      ...statusCounts,
    },
    courses: projectsByCourse.map((row) => ({
      course: row._id,
      count: row.count,
    })),
  };
}

export async function listUsers({ page = 1, limit = 20, role = "", q = "" } = {}) {
  const filter = {};
  if (role && ["Student", "Admin"].includes(role)) {
    filter.role = role;
  }
  if (q && q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), "i");
    filter.$or = [
      { name: regex },
      { email: regex },
      { username: regex },
      { studentId: regex },
    ];
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getStudentDetails(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const [requests, downloads] = await Promise.all([
    AccessRequest.find({ userId: user._id, status: { $ne: "Draft" } })
      .populate("projectId", "title slug category course")
      .sort({ createdAt: -1 }),
    Download.find({ userId: user._id })
      .populate("projectId", "title slug category")
      .sort({ downloadedAt: -1 }),
  ]);

  return {
    user,
    requests,
    downloads,
  };
}

export async function updateUserRole(targetUserId, newRole) {
  const user = await User.findById(targetUserId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (user.role === "Admin" && newRole !== "Admin") {
    const adminCount = await User.countDocuments({ role: "Admin", isActive: true });
    if (adminCount <= 1) {
      throw new ApiError(400, "Cannot demote the last active Admin account.");
    }
  }

  if (newRole === "Admin" && !/^\d{6}$/.test(user.username || "")) {
    throw new ApiError(
      400,
      "Admin accounts require a 6-digit numeric login code as their username."
    );
  }

  user.role = newRole;
  await user.save();

  return user;
}

export async function updateUserStatus(targetUserId, isActive, currentAdminId) {
  const user = await User.findById(targetUserId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (
    currentAdminId &&
    user._id.toString() === currentAdminId.toString() &&
    isActive === false
  ) {
    throw new ApiError(400, "You cannot deactivate your own Admin account.");
  }

  if (user.role === "Admin" && isActive === false) {
    const activeAdmins = await User.countDocuments({ role: "Admin", isActive: true });
    if (activeAdmins <= 1) {
      throw new ApiError(400, "Cannot deactivate the last active Admin account.");
    }
  }

  user.isActive = Boolean(isActive);
  await user.save();

  return user;
}

export async function testSmtpConfiguration() {
  return verifySmtpConnection();
}

export async function getAdminSettings(adminId) {
  const admin = await User.findById(adminId);
  if (!admin) {
    throw new ApiError(404, "Admin user not found.");
  }

  return {
    name: admin.name,
    email: admin.email,
    ...(admin.settings ? admin.settings.toObject() : {}),
  };
}

export async function updateAdminSettings(adminId, payload) {
  const admin = await User.findById(adminId);
  if (!admin) {
    throw new ApiError(404, "Admin user not found.");
  }

  if (payload.name !== undefined) {
    admin.name = payload.name;
  }

  const settingKeys = [
    "allowAccessRequests",
    "showPublishedProjects",
    "notifyNewRequests",
    "notifyRequestUpdates",
  ];

  admin.settings = admin.settings || {};
  for (const key of settingKeys) {
    if (payload[key] !== undefined) {
      admin.settings[key] = Boolean(payload[key]);
    }
  }

  await admin.save();

  return {
    name: admin.name,
    email: admin.email,
    ...admin.settings.toObject(),
  };
}
