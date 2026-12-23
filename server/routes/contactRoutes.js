// ==========================================
// 1. IMPORTS
// ==========================================
import { Router } from "express";
import { body } from "express-validator";
import { validateRequest } from "../middleware/validateMiddleware.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendContactInquiryEmail } from "../services/emailService.js";

// ==========================================
// 2. CONFIGURATION
// ==========================================
const router = Router();

// ==========================================
// 3. VALIDATION
// ==========================================
const contactValidator = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters."),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),
  body("subject")
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage("Subject must be between 2 and 150 characters."),
  body("message")
    .trim()
    .isLength({ min: 10, max: 3000 })
    .withMessage("Message must be between 10 and 3000 characters."),
];

// ==========================================
// 4. ROUTES
// ==========================================
router.post(
  "/",
  contactValidator,
  validateRequest,
  asyncHandler(async (req, res) => {
    const { name, email, subject, message } = req.body;
    const emailResult = await sendContactInquiryEmail({
      name,
      email,
      subject,
      message,
    });

    res.status(200).json({
      success: true,
      message: "Your inquiry has been received. Our team will respond shortly.",
      data: {
        emailDelivered: emailResult.sent,
      },
    });
  })
);

// ==========================================
// 5. EXPORTS
// ==========================================
export default router;
