
import express from "express";
import {
  createComment,
  getBugComments,
} from "../controllers/commentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router({ mergeParams: true });

router.use(protect);

router.route("/")
  .post(createComment)
  .get(getBugComments);

export default router;
