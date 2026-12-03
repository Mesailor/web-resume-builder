import { type Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import { isValidObjectId } from "./index.ts";
import {
  ACCESS_TOKEN_EXPIRES_IN_SEC,
  REFRESH_TOKEN_EXPIRES_IN_SEC,
  SALT_ROUNDS,
} from "../constants/auth.ts";
import { env } from "../config/env.ts";

export async function hashPassword(password: string) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(plaintextPass: string, hash: string) {
  return await bcrypt.compare(plaintextPass, hash);
}

export function generateAccessToken(userId: string) {
  return jwt.sign({ id: userId }, env.JWT_ACCESS_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN_SEC,
  });
}

export function verifyAccessToken(token: string): { id: string } {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  if (
    typeof decoded !== "object" ||
    typeof decoded.id !== "string" ||
    !isValidObjectId(decoded.id)
  ) {
    throw new Error("Invalid token payload");
  }
  return { id: decoded.id };
}

export function generateRefreshToken() {
  return randomBytes(32).toString("hex");
}

export function generateAuthTokens(userId: string) {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken();
  return { accessToken, refreshToken };
}

export function sha256(message: string) {
  return createHash("sha256").update(message).digest("hex");
}

export function getRefreshTokenExpiresAt() {
  return new Date(Date.now() + REFRESH_TOKEN_EXPIRES_IN_SEC * 1000);
}

export function setRefreshCookie(res: Response, token: string) {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/auth",
    maxAge: REFRESH_TOKEN_EXPIRES_IN_SEC * 1000,
  });
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/auth",
  });
}
