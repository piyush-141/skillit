import mongoose from "mongoose";

const companyTimelineSchema = new mongoose.Schema(
  {
    stage: { type: String, required: true },
    window: { type: String, required: true },
    details: { type: String, required: true },
  },
  { _id: false },
);

const companySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    normalizedQuery: { type: String, required: true, unique: true, index: true },
    hiringTimeline: { type: [companyTimelineSchema], default: [] },
    selectionProcess: { type: [String], default: [] },
    roles: { type: [String], default: [] },
    prepTips: { type: [String], default: [] },
    source: { type: String, enum: ["cache", "database", "gemini"], default: "gemini" },
  },
  { timestamps: true },
);

export const Company = mongoose.model("Company", companySchema);
