import { body, query } from "express-validator";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export const listProjectsValidator = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  query("level").optional().isIn(LEVELS).withMessage("Invalid difficulty level filter."),
  query("sort").optional().isIn(["newest", "oldest", "rating", "title"]),
];

export const createProjectValidator = [
  body("title")
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage("Title must be between 2 and 150 characters."),
  body("category")
    .trim()
    .notEmpty()
    .withMessage("Category is required.")
    .isLength({ max: 100 }),
  body("course")
    .trim()
    .notEmpty()
    .withMessage("Course is required.")
    .isLength({ max: 120 }),
  body("level")
    .isIn(LEVELS)
    .withMessage("Level must be Beginner, Intermediate, or Advanced."),
  body("description")
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage("Description must be between 5 and 1000 characters."),
  body("publicDescription").optional().trim().isLength({ max: 1000 }),
  body("detailsDescription").optional().trim().isLength({ max: 4000 }),
  body("owner").optional().trim().isLength({ max: 120 }),
  body("contributors").optional().isInt({ min: 1, max: 100 }).toInt(),
  body("keywords").optional().trim().isLength({ max: 500 }),
  body("published").optional().isBoolean().toBoolean(),
];

export const updateProjectValidator = [
  body("title").optional().trim().isLength({ min: 2, max: 150 }),
  body("category").optional().trim().notEmpty().isLength({ max: 100 }),
  body("course").optional().trim().notEmpty().isLength({ max: 120 }),
  body("level").optional().isIn(LEVELS).withMessage("Invalid difficulty level."),
  body("description").optional().trim().isLength({ min: 5, max: 1000 }),
  body("publicDescription").optional().trim().isLength({ max: 1000 }),
  body("detailsDescription").optional().trim().isLength({ max: 4000 }),
  body("owner").optional().trim().isLength({ max: 120 }),
  body("contributors").optional().isInt({ min: 1, max: 100 }).toInt(),
  body("keywords").optional().trim().isLength({ max: 500 }),
  body("published").optional().isBoolean().toBoolean(),
  body("isActive").optional().isBoolean().toBoolean(),
];
