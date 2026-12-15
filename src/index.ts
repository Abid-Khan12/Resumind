import "dotenv/config";

import compression from "compression";
import cookieParser from "cookie-parser";
import express, { type Express } from "express";
import helmet from "helmet";

import { globalLimiter } from "@/lib/express-rate-limit.js";
import { errorHandler } from "@/middlewares/error-handler.js";
import { notFoundHandler } from "@/middlewares/not-found-handler.js";
import { healthRoute } from "@/routes/health.route.js";
import { mainRoute } from "@/routes/main.route.js";

const app: Express = express();

app.set("trust proxy", 1);

app.use(helmet());

app.use(globalLimiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.use(compression());

app.use("/api", mainRoute);
app.use("/health", healthRoute);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
