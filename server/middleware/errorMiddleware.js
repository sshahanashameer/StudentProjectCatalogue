import multer from "multer";
import env from "../config/env.js";

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors || undefined;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === "LIMIT_FILE_SIZE") {
      message = "Uploaded file exceeds the maximum allowed size.";
    }
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = details[0]?.message || "Validation error";
    errors = details;
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid identifier for ${err.path}.`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || "field";
    message = `An account or record with this ${duplicateField} already exists.`;
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired authentication token.";
  }

  if (statusCode >= 500 && env.nodeEnv !== "test") {
    console.error(err.stack || err.message);
  }

  const payload = {
    success: false,
    message: statusCode >= 500 && env.nodeEnv === "production"
      ? "Internal Server Error"
      : message,
  };

  if (errors) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
}
