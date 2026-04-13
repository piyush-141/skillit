import { Project } from "../models/Project.js";
import { serializeProject } from "./user.service.js";

export async function listProjects(filters = {}) {
  const query = {};

  if (filters.difficulty) {
    query.difficulty = filters.difficulty;
  }

  if (filters.domain) {
    query.domain = filters.domain;
  }

  const projects = await Project.find(query).sort({ createdAt: -1 }).lean();
  return projects.map(serializeProject);
}
