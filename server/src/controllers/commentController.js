
import mongoose from "mongoose";
import Bug from "../models/Bug.js";
import Comment from "../models/Comment.js";
import Activity from "../models/Activity.js";

// POST /api/v1/bugs/:bugId/comments
export const createComment = async (req, res) => {
  try {
    const { bugId } = req.params;
    const { text } = req.body || {};

    if (!mongoose.isValidObjectId(bugId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required",
      });
    }

    if (text.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 2000 characters",
      });
    }

    const bug = await Bug.findById(bugId);

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: "Bug not found",
      });
    }

    const comment = await Comment.create({
      bug: bug._id,
      author: req.user._id,
      text: text.trim(),
    });

    await Activity.create({
      bug: bug._id,
      user: req.user._id,
      action: "commented",
      details: "A comment was added",
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate("author", "name email");

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment: populatedComment,
    });
  } catch (error) {
    console.error("Create comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to add comment",
    });
  }
};

// GET /api/v1/bugs/:bugId/comments
export const getBugComments = async (req, res) => {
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

    const comments = await Comment.find({ bug: bugId })
      .populate("author", "name email")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    console.error("Get comments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch comments",
    });
  }
};
