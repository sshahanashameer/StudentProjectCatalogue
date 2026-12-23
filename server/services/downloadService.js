import AccessRequest from "../models/AccessRequest.js";
import Download from "../models/Download.js";
import ApiError from "../utils/ApiError.js";
import { getProjectByIdOrSlug } from "./projectService.js";
import { generateSignedDownloadUrl } from "./cloudinaryService.js";

export async function requestProjectDownload({
  userId,
  projectIdOrSlug,
  assetId = null,
}) {
  const project = await getProjectByIdOrSlug(projectIdOrSlug, {
    includeResources: true,
    includeUnpublished: false,
  });

  const approvedRequest = await AccessRequest.findOne({
    userId,
    projectId: project._id,
    status: { $in: ["Approved", "Delivered"] },
  });

  if (!approvedRequest) {
    throw new ApiError(
      403,
      "You must have an approved access request before downloading this project."
    );
  }

  const resources = project.resources || [];
  if (resources.length === 0) {
    throw new ApiError(404, "No downloadable files are attached to this project.");
  }

  const selectedResource = assetId
    ? resources.find((item) => item._id.toString() === String(assetId))
    : resources[0];

  if (!selectedResource) {
    throw new ApiError(404, "Requested project file was not found.");
  }

  const downloadUrl = generateSignedDownloadUrl(selectedResource, 300);

  const downloadRecord = await Download.create({
    userId,
    projectId: project._id,
    requestId: approvedRequest._id,
    assetId: selectedResource._id.toString(),
    fileName: selectedResource.fileName,
    fileType: selectedResource.fileType,
    downloadedAt: new Date(),
  });

  if (approvedRequest.status === "Approved") {
    approvedRequest.status = "Delivered";
    await approvedRequest.save();
  }

  return {
    downloadUrl,
    expiresInSeconds: 300,
    file: {
      id: selectedResource._id,
      fileName: selectedResource.fileName,
      fileType: selectedResource.fileType,
      sizeBytes: selectedResource.sizeBytes,
    },
    download: downloadRecord,
  };
}

export async function getMyDownloads(userId, { page = 1, limit = 20 } = {}) {
  const skip = (page - 1) * limit;
  const [downloads, total] = await Promise.all([
    Download.find({ userId })
      .populate("projectId", "title slug category course level")
      .sort({ downloadedAt: -1 })
      .skip(skip)
      .limit(limit),
    Download.countDocuments({ userId }),
  ]);

  return {
    downloads,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
}
