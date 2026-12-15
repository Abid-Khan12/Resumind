import type { RequestHandler } from "express";
import { Types } from "mongoose";

import { AppError } from "@/middlewares/error-handler.js";
import analysisModel from "@/models/analysis.model.js";
import resumeModel from "@/models/resume.model.js";

const deleteResume: RequestHandler = async (request, response) => {
  const userId = request.userId;
  if (!userId) throw new AppError("Unauthorized", 401);

  const { id } = request.params as { id: string };

  const { deletedCount } = await resumeModel.deleteOne({
    _id: id,
    userId: new Types.ObjectId(userId),
  });

  if (!deletedCount) throw new AppError("Resume not found", 404);

  await analysisModel.deleteMany({
    resume: id,
    user: new Types.ObjectId(userId),
  });

  response.status(200).json({
    success: true,
    message: "Resume deleted successfully",
    data: {},
  });
};

export default deleteResume;
