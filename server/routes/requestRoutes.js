import { Router } from "express";
import * as requestController from "../controllers/requestController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  uploadEvidence,
  verifyUploadedFileSignatures,
} from "../middleware/uploadMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";
import {
  createRequestValidator,
  saveDraftValidator,
  updateRequestStatusValidator,
  listRequestsValidator,
} from "../validators/requestValidator.js";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  authorizeRoles("Student"),
  uploadEvidence,
  verifyUploadedFileSignatures,
  createRequestValidator,
  validateRequest,
  requestController.createRequest
);

router.post(
  "/drafts",
  authorizeRoles("Student"),
  uploadEvidence,
  verifyUploadedFileSignatures,
  saveDraftValidator,
  validateRequest,
  requestController.saveDraft
);

router.get(
  "/drafts",
  authorizeRoles("Student"),
  requestController.getMyDrafts
);

router.delete(
  "/drafts/:id",
  authorizeRoles("Student"),
  requestController.deleteDraft
);

router.get(
  "/mine",
  authorizeRoles("Student"),
  listRequestsValidator,
  validateRequest,
  requestController.getMyRequests
);

router.get(
  "/",
  authorizeRoles("Admin"),
  listRequestsValidator,
  validateRequest,
  requestController.listAllRequests
);

router.get("/:id", requestController.getRequestById);

router.patch(
  "/:id/status",
  authorizeRoles("Admin"),
  updateRequestStatusValidator,
  validateRequest,
  requestController.updateRequestStatus
);

export default router;
