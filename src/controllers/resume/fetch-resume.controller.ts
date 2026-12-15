import type { RequestHandler } from "express";
import { Types } from "mongoose";

import { AppError } from "@/middlewares/error-handler.js";
import analysisModel from "@/models/analysis.model.js";
import resumeModel from "@/models/resume.model.js";
import { decryptText } from "@/utils/encrypt-text.js";

export const getResumes: RequestHandler = async (request, response) => {
  const userId = request.userId;
  if (!userId) throw new AppError("Unauthorized", 401);

  const resumes = await resumeModel.aggregate([
    { $match: { userId: new Types.ObjectId(userId) } },
    { $sort: { createdAt: -1 } },
    {
      $lookup: {
        from: analysisModel.collection.name,
        localField: "_id",
        foreignField: "resumeId",
        pipeline: [{ $count: "total" }],
        as: "analyses",
      },
    },
    {
      $set: { analysisCount: { $ifNull: [{ $first: "$analyses.total" }, 0] } },
    },
    { $unset: ["analyses", "extractedText", "userId", "updatedAt", "__v"] },
  ]);

  response.status(200).json({
    success: true,
    message: "Resumes fetched successfully",
    data: { resumes },
  });
};

export const getSingleResume: RequestHandler = async (request, response) => {
  const userId = request.userId;
  if (!userId) throw new AppError("Unauthorized", 401);

  const { id } = request.params as { id: string };

  const resume = await resumeModel
    .findOne({ _id: id, userId })
    .select("+extractedText -userId -updatedAt -__v")
    .lean();

  if (!resume) throw new AppError("Resume not found", 404);

  const analyses = await analysisModel
    .find({ resumeId: resume._id, userId })
    .sort({ createdAt: 1 })
    .select("-userId -resumeId -updatedAt -__v")
    .lean();

  response.status(200).json({
    success: true,
    message: "Resume fetched successfully",
    data: {
      resume: {
        ...resume,
        extractedText: decryptText(resume.extractedText),
        analyses: analyses.map((analysis, index) => ({
          version: `v${index + 1}`,
          analysisId: analysis._id,
        })),
      },
    },
  });
};
