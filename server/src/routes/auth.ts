import { Router } from "express";
import * as z from "zod";
import { MongoServerError } from "mongodb";
import { db } from "../prisma/db.ts";
import { UserCreateSchema } from "../schemas/users.ts";
import { LoginSchema } from "../schemas/auth.ts";
import {
  BadRequestError,
  ConflictError,
  UnauthorizedError,
} from "../utils/http-error.ts";
import {
  clearRefreshCookie,
  comparePassword,
  generateAuthTokens,
  getRefreshTokenExpiresAt,
  hashPassword,
  setRefreshCookie,
  sha256,
} from "../utils/auth.ts";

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

    const { accessToken, refreshToken } = generateAuthTokens(newUser.id);
    const refreshTokenHash = sha256(refreshToken);
    await db.orm.sessions.create({
      userId: newUser.id,
      refreshTokenHash,
      expiresAt: getRefreshTokenExpiresAt(),
    });

    setRefreshCookie(res, refreshToken);
    res.status(201).send({ accessToken });
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) {
      throw new ConflictError("User with this email already exists");
    }
    throw err;
  }
});

router.post("/login", async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new BadRequestError(z.prettifyError(parsed.error));
  }
  const { email, password } = parsed.data;

  const user = await db.orm.users.where({ email }).first();
  if (!user) {
    throw new UnauthorizedError("Invalid email or password");
  }
  const passCorrect = await comparePassword(password, user.password);
  if (!passCorrect) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const { accessToken, refreshToken } = generateAuthTokens(user.id);
  const refreshTokenHash = sha256(refreshToken);
  await db.orm.sessions.create({
    userId: user.id,
    refreshTokenHash,
    expiresAt: getRefreshTokenExpiresAt(),
  });

  setRefreshCookie(res, refreshToken);
  res.send({ accessToken });
});

router.post("/refresh", async (req, res) => {
  const refreshToken: unknown = req.cookies.refreshToken;
  if (typeof refreshToken !== "string" || !refreshToken) {
    clearRefreshCookie(res);
    throw new UnauthorizedError("Failed to refresh access token");
  }

  const refreshTokenHash = sha256(refreshToken);
  const session = await db.orm.sessions.where({ refreshTokenHash }).first();
  if (!session) {
    clearRefreshCookie(res);
    throw new UnauthorizedError("Failed to refresh access token");
  }
  if (session.expiresAt < new Date()) {
    clearRefreshCookie(res);
    await db.orm.sessions.where({ id: session.id }).delete();
    throw new UnauthorizedError("Failed to refresh access token");
  }

  const user = await db.orm.users.where({ id: session.userId }).first();
  if (!user) {
    clearRefreshCookie(res);
    await db.orm.sessions.where({ id: session.id }).delete();
    throw new UnauthorizedError("Failed to refresh access token");
  }

  const { accessToken, refreshToken: newRefreshToken } = generateAuthTokens(
    user.id,
  );

  const updated = await db.orm.sessions
    .where({ id: session.id, refreshTokenHash })
    .update({
      refreshTokenHash: sha256(newRefreshToken),
      expiresAt: getRefreshTokenExpiresAt(),
    });
  if (!updated) {
    throw new UnauthorizedError("Failed to refresh access token");
  }

  setRefreshCookie(res, newRefreshToken);
  res.send({ accessToken });
});

router.post("/logout", async (req, res) => {
  const refreshToken: unknown = req.cookies.refreshToken;
  if (typeof refreshToken === "string" && refreshToken) {
    try {
      await db.orm.sessions
        .where({ refreshTokenHash: sha256(refreshToken) })
        .delete();
    } catch (err) {
      console.error("Failed to revoke session on logout:", err);
    }
  }

  clearRefreshCookie(res);
  res.sendStatus(204);
});

export default router;
