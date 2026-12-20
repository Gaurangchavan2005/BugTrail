
import mongoose from "mongoose";
import Bug from "../models/Bug.js";
import User from "../models/User.js";
import Comment from "../models/Comment.js";
import Activity from "../models/Activity.js";

const validStatuses = ["open", "in_progress", "resolved", "closed"];
const validPriorities = ["low", "medium", "high"];

const canManageBug = (bug, user) =>
  bug.reportedBy.toString() === user._id.toString() ||
  user.role === "admin";

// POST /api/v1/bugs
export const createBug = async (req, res) => {
  try {
    const { title, description, priority, assignedTo } = req.body || {};

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Bug title is required",
      });
    }

    if (title.trim().length > 150) {
      return res.status(400).json({
        success: false,
        message: "Bug title cannot exceed 150 characters",
      });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Description must be text",
      });
    }

    if (
      priority !== undefined &&
      !validPriorities.includes(priority)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority",
      });
    }

    if (
      assignedTo &&
      !mongoose.isValidObjectId(assignedTo)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid assigned user ID",
      });
    }

    if (assignedTo) {
      const userExists = await User.exists({ _id: assignedTo });

      if (!userExists) {
        return res.status(404).json({
          success: false,
          message: "Assigned user not found",
        });
      }
    }

    const bug = await Bug.create({
      title: title.trim(),
      description: description?.trim() || "",
      priority: priority || "medium",
      reportedBy: req.user._id,
      assignedTo: assignedTo || null,
    });

    await Activity.create({
      bug: bug._id,
      user: req.user._id,
      action: "created",
      details: `Bug "${bug.title}" was created`,
    });

    const populatedBug = await Bug.findById(bug._id)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email");

    return res.status(201).json({
      success: true,
      message: "Bug created successfully",
      bug: populatedBug,
    });
  } catch (error) {
    console.error("Create bug error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create bug",
    });
  }
};

// GET /api/v1/bugs
export const getAllBugs = async (req, res) => {
  try {
    const { status, priority, search } = req.query;

    const filter = {};

    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter",
        });
      }

      filter.status = status;
    }

    if (priority) {
      if (!validPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority filter",
        });
      }

      filter.priority = priority;
    }

    if (typeof search === "string" && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.title = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const total = await Bug.countDocuments(filter);

    const bugs = await Bug.find(filter)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: bugs.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      bugs,
    });
  } catch (error) {
    console.error("Get bugs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch bugs",
    });
  }
};

// GET /api/v1/bugs/:id
export const getBugById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    const bug = await Bug.findById(req.params.id)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email");

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: "Bug not found",
      });
    }

    return res.status(200).json({
      success: true,
      bug,
    });
  } catch (error) {
    console.error("Get bug error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch bug",
    });
  }
};

// PUT /api/v1/bugs/:id
export const updateBug = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: "Bug not found",
      });
    }

    if (!canManageBug(bug, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this bug",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "status",
      "priority",
      "assignedTo",
    ];

    const body = req.body && typeof req.body === "object" ? req.body : {};

    const invalidFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Unsupported fields: ${invalidFields.join(", ")}`,
      });
    }

    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update",
      });
    }

    const oldStatus = bug.status;
    const oldAssignedTo = bug.assignedTo
      ? bug.assignedTo.toString()
      : null;

    if (req.body.title !== undefined) {
      if (
        typeof req.body.title !== "string" ||
        !req.body.title.trim() ||
        req.body.title.trim().length > 150
      ) {
        return res.status(400).json({
          success: false,
          message: "Title must contain 1–150 characters",
        });
      }

      bug.title = req.body.title.trim();
    }

    if (req.body.description !== undefined) {
      if (typeof req.body.description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Description must be text",
        });
      }

      bug.description = req.body.description.trim();
    }

    if (req.body.status !== undefined) {
      if (!validStatuses.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid bug status",
        });
      }

      bug.status = req.body.status;
    }

    if (req.body.priority !== undefined) {
      if (!validPriorities.includes(req.body.priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid bug priority",
        });
      }

      bug.priority = req.body.priority;
    }

    let newAssigneeName = null;

    if (req.body.assignedTo !== undefined) {
      const newAssignee = req.body.assignedTo;

      if (newAssignee !== null) {
        if (!mongoose.isValidObjectId(newAssignee)) {
          return res.status(400).json({
            success: false,
            message: "Invalid assigned user ID",
          });
        }

        const assignedUser = await User.findById(newAssignee).select("name");

        if (!assignedUser) {
          return res.status(404).json({
            success: false,
            message: "Assigned user not found",
          });
        }

        newAssigneeName = assignedUser.name;
      }

      bug.assignedTo = newAssignee;
    }

    await bug.save();

    if (oldStatus !== bug.status) {
      await Activity.create({
        bug: bug._id,
        user: req.user._id,
        action: "status_changed",
        details: `Status changed from ${oldStatus} to ${bug.status}`,
      });
    }

    const newAssignedTo = bug.assignedTo
      ? bug.assignedTo.toString()
      : null;

    if (oldAssignedTo !== newAssignedTo) {
      await Activity.create({
        bug: bug._id,
        user: req.user._id,
        action: "assigned",
        details: newAssignedTo
          ? `Assigned to ${newAssigneeName || "a team member"}`
          : "Bug assignment was removed",
      });
    }

    const updatedBug = await Bug.findById(bug._id)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email");

    return res.status(200).json({
      success: true,
      message: "Bug updated successfully",
      bug: updatedBug,
    });
  } catch (error) {
    console.error("Update bug error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update bug",
    });
  }
};

// DELETE /api/v1/bugs/:id
export const deleteBug = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: "Bug not found",
      });
    }

    if (!canManageBug(bug, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this bug",
      });
    }

    await Promise.all([
      Comment.deleteMany({ bug: bug._id }),
      Activity.deleteMany({ bug: bug._id }),
    ]);

    await bug.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Bug and its related records deleted successfully",
    });
  } catch (error) {
    console.error("Delete bug error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete bug",
    });
  }
};
