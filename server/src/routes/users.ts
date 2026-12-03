import express from "express";
import * as z from "zod";
import { MongoServerError } from "mongodb";
import { db } from "../prisma/db.ts";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../utils/http-error.ts";
import { UserUpdateSchema } from "../schemas/users.ts";
import { toPublicUser } from "../utils/user.ts";
import { getUserId } from "../middlewares/auth-middleware.ts";

const router = express.Router();

router.get("/", async (req, res) => {
  const userId = getUserId(req);
  const user = await db.orm.users.where({ id: userId }).first();
  if (!user) {
    throw new NotFoundError("User not found");
  }

  res.send(toPublicUser(user));
});

router.patch("/", async (req, res) => {
  const userId = getUserId(req);
  const parsed = UserUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new BadRequestError(z.prettifyError(parsed.error));
  }

  try {
    const updatedUser = await db.orm.users
      .where({ id: userId })
      .update(parsed.data);
    if (!updatedUser) {
      throw new NotFoundError("User not found");
    }
    res.send(toPublicUser(updatedUser));
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) {
      throw new ConflictError("User already exists");
    }
    throw err;
  }
});

router.delete("/", async (req, res) => {
  const userId = getUserId(req);
  const deletedUser = await db.orm.users.where({ id: userId }).delete();
  if (!deletedUser) {
    throw new NotFoundError("User not found");
  }

  await db.orm.resumes.where({ userId }).deleteAndCount();
  await db.orm.sessions.where({ userId }).deleteAndCount();

  res.send({ message: "User deleted successfully", id: userId });
});

export default router;
