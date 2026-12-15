import { Router } from "express";

import deleteResume from "@/controllers/resume/delete-resume.controller.js";
import {
  getResumes,
  getSingleResume,
} from "@/controllers/resume/fetch-resume.controller.js";
import resumeUpload from "@/controllers/resume/upload-resume.controller.js";
import upload from "@/lib/multer.js";

export const resumeRoute: Router = Router();

resumeRoute.post("/", upload.single("resume"), resumeUpload);

resumeRoute.get("/", getResumes);

resumeRoute.get("/:id", getSingleResume);

resumeRoute.delete("/:id", deleteResume);
