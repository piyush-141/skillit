import mongoose from "mongoose";

const internshipSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    domain: { type: String, required: true, trim: true },
    mode: { type: String, required: true, trim: true },
    stipend: { type: String, required: true, trim: true },
    deadline: { type: Date, default: null },
    sourceUrl: { type: String, required: true, unique: true },
    tags: { type: [String], default: [] },
    description: { type: String, default: "" },
    scrapedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

internshipSchema.index({ domain: 1, mode: 1, deadline: 1 });

export const Internship = mongoose.model("Internship", internshipSchema);
