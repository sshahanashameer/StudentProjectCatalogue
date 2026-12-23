import path from "node:path";
import cloudinary, { isCloudinaryConfigured } from "../config/cloudinary.js";
import ApiError from "../utils/ApiError.js";

function uploadBufferToCloudinary(buffer, options) {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(503, "File storage service is not configured.");
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        return reject(new ApiError(502, `File upload failed: ${error.message}`));
      }
      return resolve(result);
    });

    stream.end(buffer);
  });
}

export async function uploadPublicImage(file, folder = "safedrive360/projects/images") {
  const result = await uploadBufferToCloudinary(file.buffer, {
    folder,
    resource_type: "image",
  });

  return {
    publicId: result.public_id,
    url: result.secure_url,
    fileName: file.originalname,
  };
}

export async function uploadEvidenceAttachment(file, folder = "safedrive360/requests/evidence") {
  const isPdf = file.mimetype === "application/pdf";
  const result = await uploadBufferToCloudinary(file.buffer, {
    folder,
    resource_type: isPdf ? "raw" : "image",
  });

  return {
    publicId: result.public_id,
    url: result.secure_url,
    fileName: file.originalname,
    fileType: file.mimetype,
    fileSize: file.size,
  };
}

export async function uploadPrivateResource(file, folder = "safedrive360/projects/resources") {
  const ext = path.extname(file.originalname).replace(".", "").toLowerCase() || "bin";
  const result = await uploadBufferToCloudinary(file.buffer, {
    folder,
    resource_type: "raw",
    type: "authenticated",
    format: ext,
  });

  return {
    publicId: result.public_id,
    resourceType: result.resource_type || "raw",
    fileName: file.originalname,
    fileType: ext.toUpperCase(),
    sizeBytes: file.size,
  };
}

export function generateSignedDownloadUrl(resource, expiresInSeconds = 300) {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(503, "File storage service is not configured.");
  }

  const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;

  return cloudinary.url(resource.publicId, {
    resource_type: resource.resourceType || "raw",
    type: "authenticated",
    sign_url: true,
    secure: true,
    expires_at: expiresAt,
    flags: "attachment",
  });
}

export async function deleteCloudinaryAsset(publicId, resourceType = "image") {
  if (!isCloudinaryConfigured() || !publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (error) {
    console.error(`Failed to delete Cloudinary asset ${publicId}:`, error.message);
  }
}
