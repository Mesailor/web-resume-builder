import * as z from "zod";
import { isValidObjectId } from "../utils/index.ts";

export const ResumesQuerySchema = z.object({
  userId: z.string().refine(isValidObjectId, "Invalid user ID"),
});

export const ResumeCreateSchema = z.object({
  userId: z.string().refine(isValidObjectId, "Invalid user ID"),
  content: z.string(),
});

export const ResumeUpdateSchema = z.object({
  content: z.string(),
});
