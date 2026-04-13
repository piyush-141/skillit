import mongoose from "mongoose";

const userProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    domain: { type: String, required: true },
    completedSteps: { type: [String], default: [] },
  },
  { timestamps: true },
);

userProgressSchema.index({ userId: 1, domain: 1 }, { unique: true });

export const UserProgress = mongoose.model("UserProgress", userProgressSchema);
