import bcrypt from "bcrypt";
import AccessRequest from "../models/AccessRequest.js";
import Notification from "../models/Notification.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

const BCRYPT_ROUNDS = 12;

export async function updateMyProfile(userId, updates) {
  const allowedFields = ["name", "course", "department", "yearOfStudy"];
  const safeUpdates = {};

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      safeUpdates[field] = updates[field];
    }
  }

  const user = await User.findByIdAndUpdate(userId, safeUpdates, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  return user;
}

export async function changeMyPassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new ApiError(401, "Current password is incorrect.");
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await user.save();
}

export async function getStudentDashboard(userId) {
  const [
    requestCounts,
    recentRequests,
    recentProjects,
    unreadNotifications,
  ] = await Promise.all([
    AccessRequest.aggregate([
      { $match: { userId, status: { $ne: "Draft" } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    AccessRequest.find({ userId, status: { $ne: "Draft" } })
      .populate("projectId", "title slug category")
      .sort({ createdAt: -1 })
      .limit(5),
    Project.find({ isActive: true, published: true })
      .sort({ createdAt: -1 })
      .limit(6),
    Notification.countDocuments({ recipientId: userId, isRead: false }),
  ]);

  const countsByStatus = {
    Pending: 0,
    Approved: 0,
    Rejected: 0,
    Delivered: 0,
  };

  for (const row of requestCounts) {
    countsByStatus[row._id] = row.count;
  }

  const accessibleProjects = countsByStatus.Approved + countsByStatus.Delivered;
  const totalRequests =
    countsByStatus.Pending +
    countsByStatus.Approved +
    countsByStatus.Rejected +
    countsByStatus.Delivered;

  return {
    statistics: {
      totalRequests,
      accessibleProjects,
      pendingRequests: countsByStatus.Pending,
      approvedRequests: countsByStatus.Approved,
      rejectedRequests: countsByStatus.Rejected,
      deliveredRequests: countsByStatus.Delivered,
    },
    unreadNotifications,
    recentActivity: recentRequests,
    recentProjects,
  };
}
