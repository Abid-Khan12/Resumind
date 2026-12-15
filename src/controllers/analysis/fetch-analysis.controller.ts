import type { RequestHandler } from "express";

import { AppError } from "@/middlewares/error-handler.js";
import analysisModel from "@/models/analysis.model.js";
import { decryptText } from "@/utils/encrypt-text.js";

// export const getAnalysis: RequestHandler = (request, response) => {
//   const userId = request.userId;
//   if (!userId) throw new AppError("Unauthorized", 401);
// };

export const getSingleAnalysis: RequestHandler = async (request, response) => {
  const userId = request.userId;
  if (!userId) throw new AppError("Unauthorized", 401);

  const { id: analysisId } = request.params as { id: string };

  const analysis = await analysisModel
    .findOne({
      userId,
      _id: analysisId,
    })
    .select("-resumeId -userId -__v -updatedAt")
    .lean();

  if (!analysis) throw new AppError("Analysis not found", 404);

  response.status(200).json({
    success: true,
    message: "Analysis fetched successfully",
    data: {
      analysis: {
        ...analysis,
        id: analysis._id,
        jobDescription: analysis.jobDescription
          ? decryptText(analysis.jobDescription)
          : "",
      },
    },
  });
};
