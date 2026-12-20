
import express from "express";
import { getBugActivity } from "../controllers/activityController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router({ mergeParams: true });

router.use(protect);

router.get("/", getBugActivity);

export default router;
