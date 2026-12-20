
import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    bug: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bug",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: ["created", "status_changed", "assigned", "commented"],
    },
    details: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

activitySchema.index({ bug: 1, createdAt: -1 });

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;
