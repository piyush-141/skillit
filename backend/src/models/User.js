import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const roadmapProgressSchema = new mongoose.Schema(
  {
    domain: { type: String, required: true },
    completedSteps: { type: [String], default: [] },
  },
  { _id: false },
);

const savedItemSchema = new mongoose.Schema(
  {
    itemType: {
      type: String,
      enum: ["internship", "project"],
      required: true,
    },
    itemId: { type: mongoose.Schema.Types.ObjectId, required: true },
    savedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, default: null },
    googleId: { type: String, default: null },
    preferredDomains: { type: [String], default: [] },
    roadmapProgress: { type: [roadmapProgressSchema], default: [] },
    savedItems: { type: [savedItemSchema], default: [] },
  },
  { timestamps: true },
);

userSchema.methods.comparePassword = function comparePassword(password) {
  if (!this.password) {
    return false;
  }

  return bcrypt.compare(password, this.password);
};

export const User = mongoose.model("User", userSchema);
