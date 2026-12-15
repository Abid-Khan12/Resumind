import type { RequestHandler } from "express";

import { AppError, validationError } from "@/middlewares/error-handler.js";
import resumeModel from "@/models/resume.model.js";
import { uploadSchema } from "@/schemas/resume/upload.js";
import { encryptText } from "@/utils/encrypt-text.js";
import { extractPdfText } from "@/utils/text-extracter.js";

const resumeUpload: RequestHandler = async (request, response) => {
  const userId = request.userId;
  if (!userId) throw new AppError("Unauthorized", 401);

  const { success, error, data } = uploadSchema.safeParse(request.file);

  if (!success) throw validationError(error);

  const { buffer, size, originalname } = data;

  const extractedText = await extractPdfText(buffer);

  const newResume = await resumeModel.create({
    userId,
    originalName: originalname,
    fileSize: size,
    extractedText: encryptText(extractedText),
  });

  response.status(201).json({
    success: true,
    message: "Resume uploaded successfully",
    data: { resumeId: newResume._id },
  });
};

export default resumeUpload;
