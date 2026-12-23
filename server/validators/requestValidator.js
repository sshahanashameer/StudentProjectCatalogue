import { body, param, query } from "express-validator";

export const createRequestValidator = [
  body("projectId")
    .trim()
    .notEmpty()
    .withMessage("Project ID is required."),
  body("reason").optional().trim().isLength({ max: 2000 }),
  body("intendedUse").optional().trim().isLength({ max: 1000 }),
  body("note").optional().trim().isLength({ max: 2000 }),
];

export const saveDraftValidator = [
  body("projectId")
    .trim()
    .notEmpty()
    .withMessage("Project ID is required."),
  body("reason").optional().trim().isLength({ max: 2000 }),
  body("intendedUse").optional().trim().isLength({ max: 1000 }),
  body("note").optional().trim().isLength({ max: 2000 }),
];

export const updateRequestStatusValidator = [
  param("id").isMongoId().withMessage("Invalid request ID."),
  body("status")
    .isIn(["Approved", "Rejected"])
    .withMessage("Status must be Approved or Rejected."),
  body("adminReason")
    .if(body("status").equals("Rejected"))
    .trim()
    .notEmpty()
    .withMessage("A reason is required when rejecting a request.")
    .isLength({ max: 1000 }),
];

export const listRequestsValidator = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  query("status")
    .optional()
    .isIn(["Pending", "Approved", "Rejected", "Delivered", "Draft"])
    .withMessage("Invalid status filter."),
  query("q").optional().trim().isLength({ max: 120 }),
];
