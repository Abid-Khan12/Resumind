import type { RequestHandler } from "express";

import tokenModel, { hashToken } from "@/models/token.model.js";
import { cookieOptions } from "@/utils/cookie-option.js";

const logout: RequestHandler = async (request, response) => {
  const refreshToken: string | undefined = request.cookies?.refreshToken;

  if (refreshToken) {
    await tokenModel.deleteOne({ tokenHash: hashToken(refreshToken) });
  }

  response.clearCookie("refreshToken", cookieOptions);

  response.status(200).json({
    success: true,
    message: "Logged out successfully",
    data: {},
  });
};

export default logout;
