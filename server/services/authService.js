import crypto from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import env from "../config/env.js";
import User from "../models/User.js";
import TokenBlacklist from "../models/TokenBlacklist.js";
import ApiError from "../utils/ApiError.js";
import { hashToken } from "../middleware/authMiddleware.js";
import { generateUniqueStudentId } from "../utils/generateStudentId.js";
import { sendPasswordResetEmail } from "./emailService.js";

const BCRYPT_ROUNDS = 12;

function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function registerStudent({
  name,
  username,
  email,
  password,
  course = "",
  department = "",
  yearOfStudy = "",
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();

  const existingUser = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  });

  if (existingUser) {
    if (existingUser.email === normalizedEmail) {
      throw new ApiError(409, "An account with this email already exists.");
    }
    throw new ApiError(409, "This username is already taken.");
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const studentId = await generateUniqueStudentId();

  // Public registration always creates a Student account; never trust role from client input.
  const user = await User.create({
    name,
    username: normalizedUsername,
    studentId,
    email: normalizedEmail,
    passwordHash,
    role: "Student",
    course,
    department,
    yearOfStudy,
  });

  const token = signAuthToken(user);

  return { token, user: user.toJSON() };
}

export async function loginUser({ identifier, password }) {
  const normalized = identifier.trim().toLowerCase();

  const user = await User.findOne({
    $or: [{ email: normalized }, { username: normalized }],
  }).select("+passwordHash");

  if (!user) {
    throw new ApiError(401, "Invalid email/code or password.");
  }

  if (user.isActive === false) {
    throw new ApiError(403, "Your account has been deactivated.");
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new ApiError(401, "Invalid email/code or password.");
  }

  const token = signAuthToken(user);

  return { token, user: user.toJSON() };
}

export async function logoutUser({ token, decoded }) {
  if (!token) return;

  const expiresAt = decoded?.exp
    ? new Date(decoded.exp * 1000)
    : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await TokenBlacklist.updateOne(
    { tokenHash: hashToken(token) },
    { $setOnInsert: { tokenHash: hashToken(token), expiresAt } },
    { upsert: true }
  );
}

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || user.isActive === false) {
    return;
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  user.resetPasswordTokenHash = tokenHash;
  user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    resetToken: rawToken,
  });
}

export async function resetPassword({ token, newPassword }) {
  const tokenHash = crypto.createHash("sha256").update(token.trim()).digest("hex");

  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select("+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt");

  if (!user) {
    throw new ApiError(400, "Reset token is invalid or has expired.");
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpiresAt = undefined;
  await user.save();
}
