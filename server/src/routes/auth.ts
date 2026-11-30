import { Router } from "express";
import * as z from "zod";
import { db } from "../prisma/db.ts";
import { UserCreateSchema } from "../schemas/users.ts";
import { BadRequestError, ConflictError } from "../utils/http-error.ts";
import {
  generateAuthTokens,
  getRefreshTokenExpiresAt,
  hashPassword,
  sha256,
} from "../utils/auth.ts";
import { MongoServerError } from "mongodb";

const router = Router();

router.post("/register", async (req, res) => {
  const parsed = UserCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new BadRequestError(z.prettifyError(parsed.error));
  }
  const { email, name, password } = parsed.data;

  const user = await db.orm.users.where({ email }).first();
  if (user) {
    throw new ConflictError("User with this email already exists");
  }

  const passwordHash = await hashPassword(password);
  try {
    const newUser = await db.orm.users.create({
      email,
      name,
      password: passwordHash,
    });

    const tokens = generateAuthTokens(newUser.id);
    const refreshTokenHash = sha256(tokens.refreshToken);
    await db.orm.sessions.create({
      userId: newUser.id,
      refreshTokenHash,
      expiresAt: getRefreshTokenExpiresAt(),
    });

    res.status(201).send(tokens);
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) {
      throw new ConflictError("User with this email already exists");
    }
    throw err;
  }
});

router.post("/login", (req, res) => {
  res.status(501).end();
});
router.post("/refresh", (req, res) => {
  res.status(501).end();
});
router.post("/logout", (req, res) => {
  res.status(501).end();
});

export default router;
