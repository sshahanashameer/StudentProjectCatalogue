import asyncHandler from "../utils/asyncHandler.js";
import * as notificationService from "../services/notificationService.js";

export const getMyNotifications = asyncHandler(async (req, res) => {
  const data = await notificationService.getUserNotifications(req.user._id, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
    filter: req.query.filter || "all",
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const getUnreadCount = asyncHandler(async (req, res) => {
  const data = await notificationService.getUnreadNotificationCount(req.user._id);

  res.status(200).json({
    success: true,
    data,
  });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationRead(
    req.params.id,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Notification marked as read.",
    data: { notification },
  });
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  const data = await notificationService.markAllNotificationsRead(req.user._id);

  res.status(200).json({
    success: true,
    message: "All notifications marked as read.",
    data,
  });
});
