import asyncHandler from "../utils/asyncHandler.js";
import * as requestService from "../services/requestService.js";

export const createRequest = asyncHandler(async (req, res) => {
  const request = await requestService.createAccessRequest({
    user: req.user,
    projectId: req.body.projectId,
    reason: req.body.reason,
    intendedUse: req.body.intendedUse,
    note: req.body.note,
    file: req.file || null,
  });

  res.status(201).json({
    success: true,
    message: "Access request submitted successfully.",
    data: { request },
  });
});

export const saveDraft = asyncHandler(async (req, res) => {
  const draft = await requestService.saveDraftRequest({
    user: req.user,
    projectId: req.body.projectId,
    reason: req.body.reason,
    intendedUse: req.body.intendedUse,
    note: req.body.note,
    file: req.file || null,
  });

  res.status(200).json({
    success: true,
    message: "Draft saved successfully.",
    data: { draft },
  });
});

export const getMyDrafts = asyncHandler(async (req, res) => {
  const drafts = await requestService.getMyDrafts(req.user._id);

  res.status(200).json({
    success: true,
    data: { drafts },
  });
});

export const deleteDraft = asyncHandler(async (req, res) => {
  await requestService.deleteDraft(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    message: "Draft deleted successfully.",
  });
});

export const getMyRequests = asyncHandler(async (req, res) => {
  const data = await requestService.getMyRequests(req.user._id, {
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const listAllRequests = asyncHandler(async (req, res) => {
  const data = await requestService.listAllRequests({
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
    q: req.query.q,
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const getRequestById = asyncHandler(async (req, res) => {
  const request = await requestService.getRequestById(req.params.id, req.user);

  res.status(200).json({
    success: true,
    data: { request },
  });
});

export const updateRequestStatus = asyncHandler(async (req, res) => {
  const request = await requestService.updateRequestStatus({
    requestId: req.params.id,
    status: req.body.status,
    adminReason: req.body.adminReason,
    adminUser: req.user,
  });

  res.status(200).json({
    success: true,
    message: `Request ${request.status.toLowerCase()} successfully.`,
    data: { request },
  });
});
