import { Router } from "express";
import * as downloadController from "../controllers/downloadController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = Router();

router.use(authenticate);

router.get("/mine", authorizeRoles("Student"), downloadController.getMyDownloads);

export default router;
