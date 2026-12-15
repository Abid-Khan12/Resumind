import { Router } from "express";

import analyzeResume from "@/controllers/analysis/analyze-resume.controller.js";
// import deleteAnalysis from "@/controllers/analysis/delete-analysis.controller.js";
import {
  // getAnalysis,
  getSingleAnalysis,
} from "@/controllers/analysis/fetch-analysis.controller.js";

export const analysisRoute: Router = Router();

analysisRoute.post("/:resumeId", analyzeResume);

// analysisRoute.get("/:resumeId", getAnalysis);

analysisRoute.get("/:id", getSingleAnalysis);

// analysisRoute.delete("/:id", deleteAnalysis);
