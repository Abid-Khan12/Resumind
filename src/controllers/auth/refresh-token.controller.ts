import type { RequestHandler } from "express";

import { AppError } from "@/middlewares/error-handler.js";
import tokenModel, { hashToken } from "@/models/token.model.js";
import { generateAccessToken, verifyRefreshToken } from "@/utils/token.js";

const refreshToken: RequestHandler = async (request, response) => {
  const refreshToken: string | undefined = request.cookies?.refreshToken;

  if (!refreshToken) throw new AppError("Refresh token missing", 401);

  const { userId } = verifyRefreshToken(refreshToken);

  const storedToken = await tokenModel.exists({
    userId,
    tokenHash: hashToken(refreshToken),
    expiresAt: { $gt: new Date() },
  });

  if (!storedToken) throw new AppError("Token not found", 401);

  const accessToken = generateAccessToken(userId);

  response.status(200).json({
    success: true,
    message: "Token refreshed",
    data: { accessToken },
  });
};

export default refreshToken;
