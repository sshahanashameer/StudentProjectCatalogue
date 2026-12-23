import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import env from "../config/env.js";
import User from "../models/User.js";
import TokenBlacklist from "../models/TokenBlacklist.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication required.");
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new ApiError(401, "Authentication required.");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new ApiError(401, "Invalid or expired authentication token.");
  }

  const tokenHash = hashToken(token);
  const revoked = await TokenBlacklist.exists({ tokenHash });
  if (revoked) {
    throw new ApiError(401, "Session has been logged out. Please sign in again.");
  }

  const user = await User.findById(decoded.sub);
  if (!user || user.isActive === false) {
    throw new ApiError(401, "Account is unavailable or deactivated.");
  }

  req.user = user;
  req.token = token;
  req.tokenDecoded = decoded;
  next();
});

export const optionalAuthenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const revoked = await TokenBlacklist.exists({ tokenHash: hashToken(token) });
    if (!revoked) {
      const user = await User.findById(decoded.sub);
      if (user && user.isActive !== false) {
        req.user = user;
        req.token = token;
        req.tokenDecoded = decoded;
      }
    }
  } catch {
    // Public route ignores invalid optional tokens
  }

  return next();
});
