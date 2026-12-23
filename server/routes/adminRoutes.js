import { Router } from "express";
import * as adminController from "../controllers/adminController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";
import {
  updateRoleValidator,
  updateStatusValidator,
  adminSettingsValidator,
} from "../validators/userValidator.js";

const router = Router();

router.use(authenticate, authorizeRoles("Admin"));

router.get("/stats", adminController.getStats);
router.get("/users", adminController.listUsers);
router.get("/users/:id", adminController.getStudentDetails);
router.patch(
  "/users/:id/role",
  updateRoleValidator,
  validateRequest,
  adminController.updateUserRole
);
router.patch(
  "/users/:id/status",
  updateStatusValidator,
  validateRequest,
  adminController.updateUserStatus
);
router.get("/settings", adminController.getSettings);
router.patch(
  "/settings",
  adminSettingsValidator,
  validateRequest,
  adminController.updateSettings
);
router.post("/settings/test-smtp", adminController.testSmtp);

export default router;
