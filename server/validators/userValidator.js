import { body, param } from "express-validator";

export const updateProfileValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters."),
  body("course").optional().trim().isLength({ max: 120 }),
  body("department").optional().trim().isLength({ max: 120 }),
  body("yearOfStudy").optional().trim().isLength({ max: 40 }),
];

export const changePasswordValidator = [
  body("currentPassword")
    .isString()
    .notEmpty()
    .withMessage("Current password is required."),
  body("newPassword")
    .isString()
    .isLength({ min: 8, max: 128 })
    .withMessage("New password must be at least 8 characters long.")
    .matches(/[0-9]/)
    .withMessage("New password must contain at least one digit.")
    .matches(/[A-Z]/)
    .withMessage("New password must contain at least one uppercase letter.")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("New password must contain at least one special character."),
];

export const updateRoleValidator = [
  param("id").isMongoId().withMessage("Invalid user ID."),
  body("role")
    .isIn(["Student", "Admin"])
    .withMessage("Role must be Student or Admin."),
];

export const updateStatusValidator = [
  param("id").isMongoId().withMessage("Invalid user ID."),
  body("isActive")
    .isBoolean()
    .withMessage("isActive must be a boolean value."),
];

export const adminSettingsValidator = [
  body("name").optional().trim().isLength({ min: 2, max: 100 }),
  body("allowAccessRequests").optional().isBoolean(),
  body("showPublishedProjects").optional().isBoolean(),
  body("notifyNewRequests").optional().isBoolean(),
  body("notifyRequestUpdates").optional().isBoolean(),
];
