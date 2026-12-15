import type { RequestHandler } from "express";

import { AppError, validationError } from "@/middlewares/error-handler.js";
import tokenModel, { hashToken } from "@/models/token.model.js";
import userModel from "@/models/user.model.js";
import { registerSchema } from "@/schemas/auth/register.js";
import env from "@/schemas/env/index.js";
import { cookieOptions } from "@/utils/cookie-option.js";
import { generateExpiryTime } from "@/utils/expiry-generator.js";
import { generateAccessToken, generateRefreshToken } from "@/utils/token.js";

const register: RequestHandler = async (request, response) => {
  const result = registerSchema.safeParse(request.body);

  if (!result.success) throw validationError(result.error);

  const { email, password, userName } = result.data;

  const newUser = await userModel.create({ email, userName, password });

  if (!newUser) throw new AppError("Internal server error", 500);

  const accessToken = generateAccessToken(newUser._id);
  const refreshToken = generateRefreshToken(newUser._id);

  await tokenModel.create({
    userId: newUser._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(
      Date.now() + generateExpiryTime(env.JWT_REFRESH_EXPIRY),
    ),
  });

  response.cookie("refreshToken", refreshToken, cookieOptions);

  response.status(201).json({
    success: true,
    message: "Register Successfully",
    data: {
      accessToken,
      user: { userName: newUser.userName, email: newUser.email },
    },
  });
};

export default register;
