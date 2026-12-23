import Download from "../models/Download.js";
import Project from "../models/Project.js";
import Review from "../models/Review.js";
import ApiError from "../utils/ApiError.js";
import { getProjectByIdOrSlug } from "./projectService.js";

async function recalculateProjectRating(projectId) {
  const stats = await Review.aggregate([
    { $match: { projectId } },
    {
      $group: {
        _id: "$projectId",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  const averageRating = stats[0] ? Number(stats[0].averageRating.toFixed(2)) : 0;
  const reviewCount = stats[0] ? stats[0].reviewCount : 0;

  await Project.findByIdAndUpdate(projectId, {
    rating: averageRating,
    reviewCount,
  });

  return { rating: averageRating, reviewCount };
}

export async function listProjectReviews(projectIdOrSlug, { page = 1, limit = 20 } = {}) {
  const project = await getProjectByIdOrSlug(projectIdOrSlug);
  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    Review.find({ projectId: project._id })
      .populate("userId", "name username studentId")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments({ projectId: project._id }),
  ]);

  return {
    reviews,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function createProjectReview({
  userId,
  projectIdOrSlug,
  rating,
  comment,
}) {
  const project = await getProjectByIdOrSlug(projectIdOrSlug);

  const hasDownloaded = await Download.exists({
    userId,
    projectId: project._id,
  });

  if (!hasDownloaded) {
    throw new ApiError(
      403,
      "You must download this project before submitting a review."
    );
  }

  const existingReview = await Review.exists({
    userId,
    projectId: project._id,
  });

  if (existingReview) {
    throw new ApiError(409, "You have already reviewed this project.");
  }

  const review = await Review.create({
    userId,
    projectId: project._id,
    rating,
    comment,
  });

  const ratingSummary = await recalculateProjectRating(project._id);

  await review.populate("userId", "name username studentId");

  return {
    review,
    projectRating: ratingSummary,
  };
}
