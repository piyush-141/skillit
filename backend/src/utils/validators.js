import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8)
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/\d/, "Password must contain a number");

export const authSchemas = {
  register: z.object({
    body: z.object({
      name: z.string().trim().min(2),
      email: z.string().trim().email(),
      password: passwordSchema,
      preferredDomains: z.array(z.string().trim()).default([]),
    }),
  }),
  login: z.object({
    body: z.object({
      email: z.string().trim().email(),
      password: z.string().min(1),
    }),
  }),
  google: z.object({
    body: z.object({
      credential: z.string().min(1),
    }),
  }),
};

export const internshipSchemas = {
  list: z.object({
    query: z.object({
      domain: z.string().optional(),
      mode: z.string().optional(),
      stipend: z.string().optional(),
      deadline: z.string().optional(),
    }),
  }),
};

export const companySchemas = {
  search: z.object({
    query: z.object({
      q: z.string().trim().min(2),
    }),
  }),
};

export const roadmapSchemas = {
  list: z.object({
    query: z.object({
      domain: z.string().optional(),
    }),
  }),
  progressList: z.object({
    query: z.object({
      domain: z.string().trim().min(2),
    }),
  }),
  progressSave: z.object({
    body: z.object({
      domain: z.string().trim().min(2),
      completedSteps: z.array(z.string()),
    }),
  }),
};

export const projectSchemas = {
  list: z.object({
    query: z.object({
      difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]).optional(),
      domain: z.string().optional(),
    }),
  }),
};

export const userSchemas = {
  preferences: z.object({
    body: z.object({
      preferredDomains: z.array(z.string().trim()),
    }),
  }),
  savedItems: z.object({
    body: z.object({
      itemType: z.enum(["internship", "project"]),
      itemId: z.string().min(1),
    }),
  }),
};
