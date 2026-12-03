import * as z from "zod";
import { Router } from "express";
import { db } from "../prisma/db.ts";
import { BadRequestError, NotFoundError } from "../utils/http-error.ts";
import { ResumeCreateSchema, ResumeUpdateSchema } from "../schemas/resumes.ts";
import { isValidObjectId } from "../utils/index.ts";
import { getUserId } from "../middlewares/auth-middleware.ts";

const router = Router();

router.get("/", async (req, res) => {
  const userId = getUserId(req);
  const resumes = await db.orm.resumes.where({ userId }).select("id").all();

  res.send({ resumes });
});

router.get("/:resumeId", async (req, res) => {
  const userId = getUserId(req);
  const { resumeId } = req.params;
  if (!isValidObjectId(resumeId)) {
    throw new BadRequestError("Invalid resume ID");
  }

  const resume = await db.orm.resumes.where({ id: resumeId, userId }).first();
  if (!resume) {
    throw new NotFoundError("Resume not found");
  }

  res.send(resume);
});

router.post("/", async (req, res) => {
  const userId = getUserId(req);
  const parsed = ResumeCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new BadRequestError(z.prettifyError(parsed.error));
  }

  const userExists = await db.orm.users
    .where({ id: userId })
    .select("id")
    .first();
  if (!userExists) {
    throw new NotFoundError("User not found");
  }

  const newResume = await db.orm.resumes.create({
    ...parsed.data,
    userId,
  });
  res.send(newResume);
});

router.patch("/:resumeId", async (req, res) => {
  const userId = getUserId(req);
  const { resumeId } = req.params;
  if (!isValidObjectId(resumeId)) {
    throw new BadRequestError("Invalid resume ID");
  }

  const parsed = ResumeUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new BadRequestError(z.prettifyError(parsed.error));
  }

  const updatedResume = await db.orm.resumes
    .where({ id: resumeId, userId })
    .update(parsed.data);
  if (!updatedResume) {
    throw new NotFoundError("Resume not found");
  }

  res.send(updatedResume);
});

router.delete("/:resumeId", async (req, res) => {
  const userId = getUserId(req);
  const { resumeId } = req.params;
  if (!isValidObjectId(resumeId)) {
    throw new BadRequestError("Invalid resume ID");
  }

  const deletedResume = await db.orm.resumes
    .where({ id: resumeId, userId })
    .delete();
  if (!deletedResume) {
    throw new NotFoundError("Resume not found");
  }

  res.send({ message: "Resume deleted successfully", id: deletedResume.id });
});

export default router;
