import * as z from "zod";

export const UserEmailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const UserCreateSchema = z.object({
  email: UserEmailSchema,
  name: z.string().trim().min(1).max(100).nullish(),
  password: z
    .string()
    .min(8)
    .max(72)
    .regex(
      /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
      "Password must contain at least one uppercase letter, one digit, and one special character",
    ),
});

export const UserUpdateSchema = UserCreateSchema.omit({
  password: true,
}).partial();
