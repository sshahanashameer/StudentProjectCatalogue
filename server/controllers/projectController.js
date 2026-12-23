import asyncHandler from "../utils/asyncHandler.js";
import * as projectService from "../services/projectService.js";

export const listProjects = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === "Admin";
  const includeUnpublished = isAdmin && req.query.includeUnpublished === "true";

  const data = await projectService.listProjects({
    page: req.query.page,
    limit: req.query.limit,
    q: req.query.q,
    course: req.query.course,
    category: req.query.category,
    technology: req.query.technology,
    level: req.query.level,
    sort: req.query.sort,
    includeUnpublished,
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const getProject = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === "Admin";
  const project = await projectService.getProjectByIdOrSlug(req.params.id, {
    includeResources: isAdmin,
    includeUnpublished: isAdmin,
  });

  res.status(200).json({
    success: true,
    data: { project },
  });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(
    req.body,
    req.files || {},
    req.user._id
  );

  res.status(201).json({
    success: true,
    message: "Project created successfully.",
    data: { project },
  });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(
    req.params.id,
    req.body,
    req.files || {}
  );

  res.status(200).json({
    success: true,
    message: "Project updated successfully.",
    data: { project },
  });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await projectService.deactivateProject(req.params.id);

  res.status(200).json({
    success: true,
    message: "Project deactivated successfully.",
    data: { project },
  });
});

export const deleteProjectAsset = asyncHandler(async (req, res) => {
  const project = await projectService.removeProjectAsset(
    req.params.id,
    req.params.assetId,
    req.query.type || "image"
  );

  res.status(200).json({
    success: true,
    message: "Asset removed successfully.",
    data: { project },
  });
});
