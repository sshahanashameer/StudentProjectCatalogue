import { Router } from "express";
import * as projectController from "../controllers/projectController.js";
import * as downloadController from "../controllers/downloadController.js";
import * as reviewController from "../controllers/reviewController.js";
import { authenticate, optionalAuthenticate } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  uploadProjectAssets,
  verifyUploadedFileSignatures,
} from "../middleware/uploadMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";
import {
  listProjectsValidator,
  createProjectValidator,
  updateProjectValidator,
} from "../validators/projectValidator.js";
import { createReviewValidator } from "../validators/reviewValidator.js";

const router = Router();

router.get(
  "/",
  optionalAuthenticate,
  listProjectsValidator,
  validateRequest,
  projectController.listProjects
);

router.get("/:id", optionalAuthenticate, projectController.getProject);

router.post(
  "/",
  authenticate,
  authorizeRoles("Admin"),
  uploadProjectAssets,
  verifyUploadedFileSignatures,
  createProjectValidator,
  validateRequest,
  projectController.createProject
);

router.patch(
  "/:id",
  authenticate,
  authorizeRoles("Admin"),
  uploadProjectAssets,
  verifyUploadedFileSignatures,
  updateProjectValidator,
  validateRequest,
  projectController.updateProject
);

router.delete(
  "/:id",
  authenticate,
  authorizeRoles("Admin"),
  projectController.deleteProject
);

router.delete(
  "/:id/assets/:assetId",
  authenticate,
  authorizeRoles("Admin"),
  projectController.deleteProjectAsset
);

router.post(
  "/:id/download",
  authenticate,
  authorizeRoles("Student"),
  downloadController.downloadProject
);

router.get("/:id/reviews", reviewController.listProjectReviews);

router.post(
  "/:id/reviews",
  authenticate,
  authorizeRoles("Student"),
  createReviewValidator,
  validateRequest,
  reviewController.createProjectReview
);

export default router;
