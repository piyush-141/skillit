import mongoose from "mongoose";
import { Internship } from "../models/Internship.js";
import { Project } from "../models/Project.js";
import { Roadmap } from "../models/Roadmap.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/app-error.js";

function serializeInternship(internship) {
  return {
    id: internship._id.toString(),
    title: internship.title,
    company: internship.company,
    domain: internship.domain,
    mode: internship.mode,
    stipend: internship.stipend,
    deadline: internship.deadline ? internship.deadline.toISOString() : null,
    sourceUrl: internship.sourceUrl,
    tags: internship.tags,
    description: internship.description,
  };
}

function serializeProject(project) {
  return {
    id: project._id.toString(),
    title: project.title,
    difficulty: project.difficulty,
    techStack: project.techStack,
    outcome: project.outcome,
    problemStatement: project.problemStatement,
    domain: project.domain,
  };
}

export async function buildUserProfile(userDocument) {
  const user = userDocument.toObject ? userDocument.toObject() : userDocument;

  const internshipIds = user.savedItems
    .filter((item) => item.itemType === "internship")
    .map((item) => item.itemId);
  const projectIds = user.savedItems
    .filter((item) => item.itemType === "project")
    .map((item) => item.itemId);

  const roadmapDomains = user.roadmapProgress.map((item) => item.domain);

  const [internships, projects, roadmaps] = await Promise.all([
    internshipIds.length ? Internship.find({ _id: { $in: internshipIds } }).lean() : [],
    projectIds.length ? Project.find({ _id: { $in: projectIds } }).lean() : [],
    roadmapDomains.length ? Roadmap.find({ domain: { $in: roadmapDomains } }).lean() : [],
  ]);

  const internshipsById = new Map(internships.map((item) => [item._id.toString(), item]));
  const projectsById = new Map(projects.map((item) => [item._id.toString(), item]));
  const roadmapsByDomain = new Map(roadmaps.map((item) => [item.domain, item]));

  const savedInternships = user.savedItems
    .filter((item) => item.itemType === "internship")
    .map((item) => internshipsById.get(item.itemId.toString()))
    .filter(Boolean)
    .map((item) => ({
      id: item._id.toString(),
      title: item.title,
      subtitle: item.company,
      href: `/internships/${item._id.toString()}`,
    }));

  const savedProjects = user.savedItems
    .filter((item) => item.itemType === "project")
    .map((item) => projectsById.get(item.itemId.toString()))
    .filter(Boolean)
    .map((item) => ({
      id: item._id.toString(),
      title: item.title,
      subtitle: item.domain,
      href: `/projects?project=${item._id.toString()}`,
    }));

  const roadmapProgress = user.roadmapProgress.map((entry) => {
    const roadmap = roadmapsByDomain.get(entry.domain);
    const totalSteps = roadmap?.steps?.length ?? entry.completedSteps.length;
    const completedSteps = Array.from(new Set(entry.completedSteps));

    return {
      domain: entry.domain,
      completedSteps,
      totalSteps,
      progressPercentage: totalSteps
        ? Math.round((completedSteps.length / totalSteps) * 100)
        : 0,
    };
  });

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    preferredDomains: user.preferredDomains,
    roadmapProgress,
    savedItems: {
      internships: savedInternships,
      projects: savedProjects,
    },
  };
}

export async function getUserProfileById(userId) {
  const user = await User.findById(userId);
  return user ? buildUserProfile(user) : null;
}

export async function updateUserPreferences(userId, preferredDomains) {
  const user = await User.findByIdAndUpdate(
    userId,
    { preferredDomains },
    { new: true },
  );

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return buildUserProfile(user);
}

export async function saveUserItem(userId, itemType, itemId) {
  if (!mongoose.Types.ObjectId.isValid(itemId)) {
    throw new AppError("Invalid item id", 400);
  }

  const targetExists =
    itemType === "internship"
      ? await Internship.exists({ _id: itemId })
      : await Project.exists({ _id: itemId });

  if (!targetExists) {
    throw new AppError("Item not found", 404);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const exists = user.savedItems.some(
    (item) => item.itemType === itemType && item.itemId.toString() === itemId,
  );

  if (!exists) {
    user.savedItems.unshift({ itemType, itemId: new mongoose.Types.ObjectId(itemId) });
    await user.save();
  }

  return buildUserProfile(user);
}

export async function removeUserItem(userId, itemType, itemId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  user.savedItems = user.savedItems.filter(
    (item) => !(item.itemType === itemType && item.itemId.toString() === itemId),
  );
  await user.save();

  return buildUserProfile(user);
}

export { serializeInternship, serializeProject };
