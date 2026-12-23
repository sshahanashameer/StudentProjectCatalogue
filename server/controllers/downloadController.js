import asyncHandler from "../utils/asyncHandler.js";
import * as downloadService from "../services/downloadService.js";

export const downloadProject = asyncHandler(async (req, res) => {
  const data = await downloadService.requestProjectDownload({
    userId: req.user._id,
    projectIdOrSlug: req.params.id,
    assetId: req.body?.assetId || req.query?.assetId || null,
  });

  res.status(200).json({
    success: true,
    message: "Download link generated.",
    data,
  });
});

export const getMyDownloads = asyncHandler(async (req, res) => {
  const data = await downloadService.getMyDownloads(req.user._id, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });

  res.status(200).json({
    success: true,
    data,
  });
});
