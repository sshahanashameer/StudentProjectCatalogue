import { body } from "express-validator";

const strongPasswordRule = (field = "password") =>
  body(field)
    .isString()
    .withMessage("Password is required.")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be at least 8 characters long.")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one digit.")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter.")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("Password must contain at least one special character.");

export const registerValidator = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters."),
  body("username")
    .trim()
    .toLowerCase()
    .isLength({ min: 3, max: 30 })
    .withMessage("Username must be between 3 and 30 characters.")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username may only contain letters, numbers, and underscores."),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),
  strongPasswordRule("password"),
  body("course").optional().trim().isLength({ max: 120 }),
  body("department").optional().trim().isLength({ max: 120 }),
  body("yearOfStudy").optional().trim().isLength({ max: 40 }),
];

export const loginValidator = [
  body().custom((value) => {
    const identifier = value.email || value.emailOrCode || value.username;
    if (!identifier || typeof identifier !== "string" || !identifier.trim()) {
      throw new Error("Email or login code is required.");
    }
    return true;
  }),
  body("password")
    .isString()
    .notEmpty()
    .withMessage("Password is required."),
];

export const forgotPasswordValidator = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),
];

export const resetPasswordValidator = [
  body("token").trim().notEmpty().withMessage("Reset token is required."),
  strongPasswordRule("newPassword"),
];
