import { Router } from "express";

import { authorize } from "@/middlewares/auth-middleware.js";
import { analysisRoute } from "@/routes/analysis.route.js";
import { authRoute } from "@/routes/auth.route.js";
import { resumeRoute } from "@/routes/resume.route.js";

export const mainRoute: Router = Router();

mainRoute.use("/auth", authRoute);

mainRoute.use("/resume", authorize, resumeRoute);

mainRoute.use("/analysis", authorize, analysisRoute);
