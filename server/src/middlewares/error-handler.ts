import type { ErrorRequestHandler } from "express";
import { HttpError } from "../utils/http-error.ts";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.error(err); // log the real error on the server

  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }

  if (err.expose && typeof err.status === "number") {
    return res.status(err.status).json({ message: err.message });
  }

  res.status(500).json({ message: "Server error occurred" });
};
