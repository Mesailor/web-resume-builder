import { type Request, type Response, type NextFunction } from "express";
import { UnauthorizedError } from "../utils/http-error.ts";
import { verifyAccessToken } from "../utils/auth.ts";

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new UnauthorizedError("Missing or invalid Authorization header");
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = verifyAccessToken(token);
    req.userId = payload.id;
  } catch (err) {
    throw new UnauthorizedError("Invalid or expired access token");
  }
  next();
}

export function getUserId(req: Request): string {
  if (!req.userId) {
    throw new UnauthorizedError();
  }
  return req.userId;
}
