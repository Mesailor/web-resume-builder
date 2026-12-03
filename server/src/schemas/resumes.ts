import * as z from "zod";

export const ResumeCreateSchema = z.object({
  content: z.string(),
});

export const ResumeUpdateSchema = z.object({
  content: z.string(),
});
