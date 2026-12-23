import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";
import {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from "../validators/authValidator.js";

const router = Router();

router.post(
  "/register",
  authLimiter,
  registerValidator,
  validateRequest,
  authController.register
);

router.post(
  "/login",
  authLimiter,
  loginValidator,
  validateRequest,
  authController.login
);

router.post("/logout", authenticate, authController.logout);

router.post(
  "/forgot-password",
  authLimiter,
  forgotPasswordValidator,
  validateRequest,
  authController.forgotPassword
);

router.post(
  "/reset-password",
  authLimiter,
  resetPasswordValidator,
  validateRequest,
  authController.resetPassword
);

export default router;
