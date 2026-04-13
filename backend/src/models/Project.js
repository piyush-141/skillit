import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      required: true,
    },
    techStack: { type: [String], default: [] },
    outcome: { type: String, required: true },
    problemStatement: { type: String, required: true },
    domain: { type: String, required: true },
  },
  { timestamps: true },
);

export const Project = mongoose.model("Project", projectSchema);
