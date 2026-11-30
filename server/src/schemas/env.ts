import * as z from "zod";

export const EnvSchema = z.object({
  DATABASE_URL: z.string().startsWith("mongodb"),
  JWT_ACCESS_SECRET: z.string().min(32),
});
