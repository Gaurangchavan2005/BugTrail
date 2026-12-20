
import mongoose from "mongoose";
import Bug from "../models/Bug.js";
import Activity from "../models/Activity.js";

// GET /api/v1/bugs/:bugId/activity
export const getBugActivity = async (req, res) => {
  try {
    const { bugId } = req.params;

    if (!mongoose.isValidObjectId(bugId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    const bugExists = await Bug.exists({ _id: bugId });

    if (!bugExists) {
      return res.status(404).json({
        success: false,
        message: "Bug not found",
      });
    }

    const activities = await Activity.find({ bug: bugId })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    console.error("Get activity error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch activity history",
    });
  }
};
