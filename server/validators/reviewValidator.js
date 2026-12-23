import { body } from "express-validator";

export const createReviewValidator = [
  body("rating")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be an integer between 1 and 5.")
    .toInt(),
  body("comment")
    .trim()
    .isLength({ min: 3, max: 1500 })
    .withMessage("Comment must be between 3 and 1500 characters."),
];
