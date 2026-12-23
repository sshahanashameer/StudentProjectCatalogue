import asyncHandler from "../utils/asyncHandler.js";
import * as adminService from "../services/adminService.js";

export const getStats = asyncHandler(async (_req, res) => {
  const stats = await adminService.getAdminStats();

  res.status(200).json({
    success: true,
    data: stats,
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const data = await adminService.listUsers({
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
    role: req.query.role || "",
    q: req.query.q || "",
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const getStudentDetails = asyncHandler(async (req, res) => {
  const data = await adminService.getStudentDetails(req.params.id);

  res.status(200).json({
    success: true,
    data,
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserRole(req.params.id, req.body.role);

  res.status(200).json({
    success: true,
    message: "User role updated successfully.",
    data: { user },
  });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserStatus(
    req.params.id,
    req.body.isActive,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: `Account ${user.isActive ? "activated" : "deactivated"} successfully.`,
    data: { user },
  });
});

export const testSmtp = asyncHandler(async (_req, res) => {
  const result = await adminService.testSmtpConfiguration();

  res.status(200).json({
    success: result.ok,
    message: result.message,
    data: result,
  });
});

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await adminService.getAdminSettings(req.user._id);

  res.status(200).json({
    success: true,
    data: { settings },
  });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await adminService.updateAdminSettings(req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: "Settings saved successfully.",
    data: { settings },
  });
});
