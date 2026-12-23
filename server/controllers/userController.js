import asyncHandler from "../utils/asyncHandler.js";
import * as userService from "../services/userService.js";

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user.toJSON() },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await userService.updateMyProfile(req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: "Profile updated successfully.",
    data: { user: user.toJSON() },
  });
});

export const changeMyPassword = asyncHandler(async (req, res) => {
  await userService.changeMyPassword(req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: "Password updated successfully.",
  });
});

export const getStudentDashboard = asyncHandler(async (req, res) => {
  const data = await userService.getStudentDashboard(req.user._id);

  res.status(200).json({
    success: true,
    data,
  });
});
