import asyncHandler from "../utils/asyncHandler.js";
import * as authService from "../services/authService.js";

export const register = asyncHandler(async (req, res) => {
  const { name, username, email, password, course, department, yearOfStudy } =
    req.body;

  const data = await authService.registerStudent({
    name,
    username,
    email,
    password,
    course,
    department,
    yearOfStudy,
  });

  res.status(201).json({
    success: true,
    message: "Student account registered successfully.",
    data,
  });
});

export const login = asyncHandler(async (req, res) => {
  const identifier =
    req.body.email || req.body.emailOrCode || req.body.username;
  const { password } = req.body;

  const data = await authService.loginUser({ identifier, password });

  res.status(200).json({
    success: true,
    message: "Signed in successfully.",
    data,
  });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser({
    token: req.token,
    decoded: req.tokenDecoded,
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(req.body.email);

  res.status(200).json({
    success: true,
    message:
      "If an account with that email exists, a password reset email has been sent.",
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword({
    token: req.body.token,
    newPassword: req.body.newPassword,
  });

  res.status(200).json({
    success: true,
    message: "Password has been reset successfully.",
  });
});
