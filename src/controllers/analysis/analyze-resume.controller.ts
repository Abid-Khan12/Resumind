import type { RequestHandler } from "express";

import { AppError } from "@/middlewares/error-handler.js";
import { validationError } from "@/middlewares/error-handler.js";
import analysisModel from "@/models/analysis.model.js";
import resumeModel from "@/models/resume.model.js";
import { analyzeResumeSchema } from "@/schemas/analysis/analyze.js";
import { analyzeResume as runResumeAnalysis } from "@/utils/ai-helper.js";
import { decryptText, encryptText } from "@/utils/encrypt-text.js";

const analyzeResume: RequestHandler = async (request, response) => {
  const userId = request.userId;
  if (!userId) throw new AppError("Unauthorized", 401);

  const { resumeId } = request.params as { resumeId: string };
  const { success, data, error } = analyzeResumeSchema.safeParse(request.body);
  if (!success) throw validationError(error);

  const { company, jobDescription, jobTitle } = data;

  const resume = await resumeModel
    .findOne({ _id: resumeId, userId })
    .select("+extractedText");
  if (!resume) throw new AppError("Resume not found", 404);
  if (!resume.extractedText) {
    throw new AppError("Resume text is not available for analysis", 422);
  }

  const analysis = await analysisModel.create({
    resumeId: resume._id,
    userId,
    jobTitle,
    company,
    jobDescription: jobDescription ? encryptText(jobDescription) : "",
    status: "processing",
  });

  try {
    const { data: result, aiModel } = await runResumeAnalysis({
      resumeText: decryptText(resume.extractedText),
      jobTitle,
      jobDescription,
    });

    analysis.set({
      atsScore: result.atsScore,
      summary: result.summary,
      matchedSkills: result.matchedSkills,
      missingSkills: result.missingSkills,
      experienceMatch: result.experienceMatch,
      strengths: result.strengths,
      improvements: result.improvements,
      keywordGaps: result.keywordGaps,
      recommendations: result.recommendations,
      verdict: result.verdict,
      aiModel,
      status: "completed",
    });

    await analysis.save();
  } catch {
    analysis.status = "failed";
    await analysis.save();

    throw new AppError("Resume analysis failed, please try again", 502);
  }

  response.status(201).json({
    success: true,
    message: "Resume analyzed successfully",
    data: {
      id: analysis._id,
      resumeId: analysis.resumeId,
      jobTitle: analysis.jobTitle,
      company: analysis.company,
      summary: analysis.summary,
      atsScore: analysis.atsScore,
      matchedSkills: analysis.matchedSkills,
      missingSkills: analysis.missingSkills,
      strengths: analysis.strengths,
      improvements: analysis.improvements,
      recommendations: analysis.recommendations,
      aiModel: analysis.aiModel,
      status: analysis.status,
      createdAt: analysis.createdAt,
    },
  });
};

export default analyzeResume;
