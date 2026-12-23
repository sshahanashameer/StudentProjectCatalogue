import mongoose from "mongoose";
import AccessRequest from "../models/AccessRequest.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { uploadEvidenceAttachment } from "./cloudinaryService.js";
import {
  notifyAdminsOfNewRequest,
  notifyStudentOfRequestStatus,
} from "./notificationService.js";
import { sendRequestStatusEmail } from "./emailService.js";

async function resolveActiveProject(projectIdOrSlug) {
  const query = mongoose.isValidObjectId(projectIdOrSlug)
    ? { _id: projectIdOrSlug }
    : { slug: String(projectIdOrSlug).trim().toLowerCase() };

  const project = await Project.findOne({
    ...query,
    isActive: true,
    published: true,
  });

  if (!project) {
    throw new ApiError(404, "Project not found or unavailable.");
  }

  return project;
}

export async function createAccessRequest({
  user,
  projectId,
  reason = "",
  intendedUse = "",
  note = "",
  file = null,
}) {
  const adminSettings = await User.findOne({ role: "Admin" }).select("settings");
  if (adminSettings?.settings?.allowAccessRequests === false) {
    throw new ApiError(403, "Project access requests are currently disabled.");
  }

  const project = await resolveActiveProject(projectId);

  const effectiveReason = (reason || note || "").trim();
  if (!effectiveReason) {
    throw new ApiError(400, "Please provide a reason or note for your request.");
  }

  const existingActive = await AccessRequest.findOne({
    userId: user._id,
    projectId: project._id,
    status: { $in: ["Pending", "Approved", "Delivered"] },
  });

  if (existingActive) {
    throw new ApiError(
      409,
      `You already have a ${existingActive.status.toLowerCase()} request for this project.`
    );
  }

  let attachment = null;
  if (file) {
    attachment = await uploadEvidenceAttachment(file);
  } else {
    const existingDraft = await AccessRequest.findOne({
      userId: user._id,
      projectId: project._id,
      status: "Draft",
    });
    if (existingDraft?.attachment) {
      attachment = existingDraft.attachment;
    }
  }

  // Remove any existing draft for this project now that it is submitted
  await AccessRequest.deleteMany({
    userId: user._id,
    projectId: project._id,
    status: "Draft",
  });

  const request = await AccessRequest.create({
    userId: user._id,
    projectId: project._id,
    reason: effectiveReason,
    intendedUse: intendedUse.trim(),
    note: (note || effectiveReason).trim(),
    attachment,
    status: "Pending",
  });

  await notifyAdminsOfNewRequest({
    request,
    student: user,
    project,
  });

  return request.populate([
    { path: "projectId", select: "title slug category course level" },
    { path: "userId", select: "name email username studentId" },
  ]);
}

export async function saveDraftRequest({
  user,
  projectId,
  reason = "",
  intendedUse = "",
  note = "",
  file = null,
}) {
  const project = await resolveActiveProject(projectId);

  let attachmentUpdate;
  if (file) {
    attachmentUpdate = await uploadEvidenceAttachment(file);
  }

  const updateFields = {
    reason: reason.trim(),
    intendedUse: intendedUse.trim(),
    note: (note || reason).trim(),
  };

  if (attachmentUpdate) {
    updateFields.attachment = attachmentUpdate;
  }

  const draft = await AccessRequest.findOneAndUpdate(
    {
      userId: user._id,
      projectId: project._id,
      status: "Draft",
    },
    {
      $set: updateFields,
      $setOnInsert: {
        userId: user._id,
        projectId: project._id,
        status: "Draft",
      },
    },
    { returnDocument: "after", upsert: true }
  ).populate("projectId", "title slug category course level");

  return draft;
}

export async function getMyDrafts(userId) {
  return AccessRequest.find({ userId, status: "Draft" })
    .populate("projectId", "title slug category course level")
    .sort({ updatedAt: -1 });
}

export async function deleteDraft(draftId, userId) {
  const deleted = await AccessRequest.findOneAndDelete({
    _id: draftId,
    userId,
    status: "Draft",
  });

  if (!deleted) {
    throw new ApiError(404, "Draft request not found.");
  }

  return deleted;
}

export async function getMyRequests(userId, { page = 1, limit = 20, status = "" } = {}) {
  const query = { userId };
  if (status) {
    query.status = status;
  } else {
    query.status = { $ne: "Draft" };
  }

  const skip = (page - 1) * limit;
  const [requests, total] = await Promise.all([
    AccessRequest.find(query)
      .populate("projectId", "title slug category course level")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AccessRequest.countDocuments(query),
  ]);

  return {
    requests,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function listAllRequests({ page = 1, limit = 20, status = "", q = "" } = {}) {
  const query = status ? { status } : { status: { $ne: "Draft" } };

  if (q && q.trim()) {
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    const [matchingUsers, matchingProjects] = await Promise.all([
      User.find({
        $or: [{ name: regex }, { email: regex }, { studentId: regex }],
      }).select("_id"),
      Project.find({
        $or: [{ title: regex }, { course: regex }],
      }).select("_id"),
    ]);

    query.$or = [
      { userId: { $in: matchingUsers.map((u) => u._id) } },
      { projectId: { $in: matchingProjects.map((p) => p._id) } },
    ];
  }

  const skip = (page - 1) * limit;
  const [requests, total] = await Promise.all([
    AccessRequest.find(query)
      .populate("userId", "name email username studentId")
      .populate("projectId", "title slug category course level")
      .populate("reviewedBy", "name username")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AccessRequest.countDocuments(query),
  ]);

  return {
    requests,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getRequestById(requestId, currentUser) {
  const request = await AccessRequest.findById(requestId)
    .populate("userId", "name email username studentId course department")
    .populate("projectId", "title slug category course level description")
    .populate("reviewedBy", "name username");

  if (!request) {
    throw new ApiError(404, "Access request not found.");
  }

  const isOwner = request.userId?._id?.toString() === currentUser._id.toString();
  if (currentUser.role !== "Admin" && !isOwner) {
    throw new ApiError(403, "You do not have permission to view this request.");
  }

  return request;
}

export async function updateRequestStatus({
  requestId,
  status,
  adminReason = "",
  adminUser,
}) {
  const request = await AccessRequest.findById(requestId)
    .populate("userId", "name email studentId")
    .populate("projectId", "title slug");

  if (!request) {
    throw new ApiError(404, "Access request not found.");
  }

  if (request.status !== "Pending") {
    throw new ApiError(
      400,
      `Cannot change status of a request that is already ${request.status}.`
    );
  }

  if (status === "Rejected" && !adminReason.trim()) {
    throw new ApiError(400, "A reason is required when rejecting a request.");
  }

  request.status = status;
  request.adminReason = status === "Rejected" ? adminReason.trim() : adminReason.trim();
  request.reviewedBy = adminUser._id;
  request.reviewedAt = new Date();
  await request.save();

  await notifyStudentOfRequestStatus({
    request: { _id: request._id, userId: request.userId._id },
    project: request.projectId,
    status,
    adminReason: request.adminReason,
  });

  // Email failures are logged in emailService and must not reverse the saved status.
  await sendRequestStatusEmail({
    to: request.userId.email,
    studentName: request.userId.name,
    projectTitle: request.projectId.title,
    status,
    adminReason: request.adminReason,
  });

  return request;
}
