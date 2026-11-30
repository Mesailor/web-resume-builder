import "dotenv/config";
import { EnvSchema } from "../schemas/env.ts";
export const env = EnvSchema.parse(process.env);
