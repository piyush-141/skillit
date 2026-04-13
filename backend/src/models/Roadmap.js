import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false },
);

const stepSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    estimatedHours: { type: Number, default: 4 },
    resources: { type: [resourceSchema], default: [] },
  },
  { _id: false },
);

const roadmapSchema = new mongoose.Schema(
  {
    domain: { type: String, required: true, unique: true },
    steps: { type: [stepSchema], default: [] },
  },
  { timestamps: true },
);

export const Roadmap = mongoose.model("Roadmap", roadmapSchema);
