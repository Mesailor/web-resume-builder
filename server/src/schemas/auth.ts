import * as z from "zod";
import { UserEmailSchema } from "./users.ts";

export const LoginSchema = z.object({
  email: UserEmailSchema,
  password: z.string().min(1),
});
