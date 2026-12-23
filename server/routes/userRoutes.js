import { Router } from "express";
import * as userController from "../controllers/userController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";
import {
  updateProfileValidator,
  changePasswordValidator,
} from "../validators/userValidator.js";

const router = Router();

router.use(authenticate);

router.get("/me", userController.getMe);

router.patch(
  "/me",
  authorizeRoles("Student"),
  updateProfileValidator,
  validateRequest,
  userController.updateMe
);

router.patch(
  "/me/password",
  changePasswordValidator,
  validateRequest,
  userController.changeMyPassword
);

router.get(
  "/me/dashboard",
  authorizeRoles("Student"),
  userController.getStudentDashboard
);

export default router;
