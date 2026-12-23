import asyncHandler from "../utils/asyncHandler.js";
import * as reviewService from "../services/reviewService.js";

export const listProjectReviews = asyncHandler(async (req, res) => {
  const data = await reviewService.listProjectReviews(req.params.id, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const createProjectReview = asyncHandler(async (req, res) => {
  const data = await reviewService.createProjectReview({
    userId: req.user._id,
    projectIdOrSlug: req.params.id,
    rating: req.body.rating,
    comment: req.body.comment,
  });

  res.status(201).json({
    success: true,
    message: "Review submitted successfully.",
    data,
  });
});
