import Notification from "../models/Notification.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

export async function createNotification({
  recipientId,
  type = "system",
  title,
  message,
  relatedRequestId = null,
  relatedProjectId = null,
}) {
  return Notification.create({
    recipientId,
    type,
    title,
    message,
    relatedRequestId,
    relatedProjectId,
  });
}

export async function notifyAdminsOfNewRequest({ request, student, project }) {
  const admins = await User.find({
    role: "Admin",
    isActive: true,
    "settings.notifyNewRequests": { $ne: false },
  }).select("_id");

  if (admins.length === 0) return [];

  const docs = admins.map((admin) => ({
    recipientId: admin._id,
    type: "request_submitted",
    title: "New access request",
    message: `${student.name} submitted a request for ${project.title}.`,
    relatedRequestId: request._id,
    relatedProjectId: project._id,
  }));

  return Notification.insertMany(docs);
}

export async function notifyStudentOfRequestStatus({
  request,
  project,
  status,
  adminReason = "",
}) {
  const type = status === "Approved" ? "request_approved" : "request_rejected";
  const title =
    status === "Approved" ? "Access request approved" : "Access request rejected";
  const message =
    status === "Approved"
      ? `Your request for ${project.title} has been approved. You can now download project files.`
      : `Your request for ${project.title} was rejected.${adminReason ? ` Reason: ${adminReason}` : ""}`;

  return createNotification({
    recipientId: request.userId,
    type,
    title,
    message,
    relatedRequestId: request._id,
    relatedProjectId: project._id,
  });
}

export async function getUserNotifications(userId, { page = 1, limit = 20, filter = "all" } = {}) {
  const query = { recipientId: userId };
  if (filter === "unread") query.isRead = false;
  if (filter === "read") query.isRead = true;

  const skip = (page - 1) * limit;
  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments(query),
    Notification.countDocuments({ recipientId: userId, isRead: false }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getUnreadNotificationCount(userId) {
  const unreadCount = await Notification.countDocuments({
    recipientId: userId,
    isRead: false,
  });
  return { unreadCount };
}

export async function markNotificationRead(notificationId, userId) {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipientId: userId },
    { isRead: true, readAt: new Date() },
    { returnDocument: "after" }
  );

  if (!notification) {
    throw new ApiError(404, "Notification not found.");
  }

  return notification;
}

export async function markAllNotificationsRead(userId) {
  const result = await Notification.updateMany(
    { recipientId: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
  return { modifiedCount: result.modifiedCount };
}
