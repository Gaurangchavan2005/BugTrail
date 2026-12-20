
import express from "express";
import {
  createBug,
  getAllBugs,
  getBugById,
  updateBug,
  deleteBug,
} from "../controllers/bugController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All bug routes require authentication
router.use(protect);

router.route("/")
  .post(createBug)
  .get(getAllBugs);

router.route("/:id")
  .get(getBugById)
  .put(updateBug)
  .delete(deleteBug);

export default router;
