import express, { type Express } from "express";
import cookieParser from "cookie-parser";
import userRouter from "./routes/users.ts";
import resumeRouter from "./routes/resumes.ts";
import authRouter from "./routes/auth.ts";
import { errorHandler } from "./middlewares/error-handler.ts";
import { NotFoundError } from "./utils/http-error.ts";
import { authMiddleware } from "./middlewares/auth-middleware.ts";

const app: Express = express();
const port = 3000;

app.use(express.json());
app.use(cookieParser());

app.use("/users", authMiddleware, userRouter);
app.use("/resumes", authMiddleware, resumeRouter);

app.use("/auth", authRouter);

app.use((req, res) => {
  throw new NotFoundError("Route not found");
});

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});
