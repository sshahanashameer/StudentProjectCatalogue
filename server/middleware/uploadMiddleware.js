import multer from "multer";
import ApiError from "../utils/ApiError.js";

const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const EVIDENCE_MIME_TYPES = [...IMAGE_MIME_TYPES, "application/pdf"];
const RESOURCE_MIME_TYPES = [
  "application/zip",
  "application/x-zip-compressed",
  "application/pdf",
];

function hasMatchingMagicBytes(buffer, mimeType) {
  if (!buffer || buffer.length < 4) return false;

  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (mimeType === "application/zip" || mimeType === "application/x-zip-compressed") {
    return (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07)
    );
  }
  return false;
}

export function verifyUploadedFileSignatures(req, _res, next) {
  const files = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files)) files.push(...req.files);
  else if (req.files && typeof req.files === "object") {
    Object.values(req.files).forEach((group) => {
      if (Array.isArray(group)) files.push(...group);
    });
  }

  for (const file of files) {
    if (!file.size || file.size === 0) {
      return next(new ApiError(400, "Uploaded file must not be empty."));
    }
    if (!hasMatchingMagicBytes(file.buffer, file.mimetype)) {
      return next(
        new ApiError(400, `File signature does not match declared type (${file.mimetype}).`)
      );
    }
  }
  return next();
}

export const uploadEvidence = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, cb) {
    if (!EVIDENCE_MIME_TYPES.includes(file.mimetype)) {
      return cb(new ApiError(400, "Only JPG, PNG, WEBP, and PDF files are allowed."));
    }
    return cb(null, true);
  },
}).single("attachment");

export const uploadProjectAssets = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024, files: 10 },
  fileFilter(_req, file, cb) {
    if (file.fieldname === "images" || file.fieldname === "screenshots") {
      if (!IMAGE_MIME_TYPES.includes(file.mimetype)) {
        return cb(new ApiError(400, "Project images must be JPG, PNG, or WEBP."));
      }
      return cb(null, true);
    }
    if (file.fieldname === "resources" || file.fieldname === "projectFile") {
      if (!RESOURCE_MIME_TYPES.includes(file.mimetype)) {
        return cb(new ApiError(400, "Project resources must be ZIP or PDF files."));
      }
      return cb(null, true);
    }
    return cb(new ApiError(400, `Unexpected upload field: ${file.fieldname}`));
  },
}).fields([
  { name: "images", maxCount: 5 },
  { name: "screenshots", maxCount: 5 },
  { name: "resources", maxCount: 5 },
  { name: "projectFile", maxCount: 1 },
]);
