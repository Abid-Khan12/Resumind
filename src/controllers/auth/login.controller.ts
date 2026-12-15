import type { RequestHandler } from "express";

import { AppError, validationError } from "@/middlewares/error-handler.js";
import tokenModel, { hashToken } from "@/models/token.model.js";
import userModel from "@/models/user.model.js";
import { loginSchema } from "@/schemas/auth/login.js";
import env from "@/schemas/env/index.js";
import { cookieOptions } from "@/utils/cookie-option.js";
import { generateExpiryTime } from "@/utils/expiry-generator.js";
import { generateAccessToken, generateRefreshToken } from "@/utils/token.js";

const login: RequestHandler = async (request, response) => {
  const result = loginSchema.safeParse(request.body);

  if (!result.success) throw validationError(result.error);

  const { email, password } = result.data;

  const user = await userModel.findOne({ email }).select("+password");

  if (!user) throw new AppError("User not found", 404);

  const isPassValid = await user.comparePassword(password);

  if (!isPassValid) throw new AppError("Invalid Credentials", 400);

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  const tokenExit = await tokenModel.exists({ userId: user._id });

  if (tokenExit) {
    await tokenModel.updateOne(
      { userId: user._id },
      {
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(
          Date.now() + generateExpiryTime(env.JWT_REFRESH_EXPIRY),
        ),
      },
    );
  } else {
    await tokenModel.create({
      userId: user._id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(
        Date.now() + generateExpiryTime(env.JWT_REFRESH_EXPIRY),
      ),
    });
  }

  response.cookie("refreshToken", refreshToken, cookieOptions);

  response.status(200).json({
    success: true,
    message: "Login Successfully",
    data: { accessToken, user: { userName: user.userName, email: user.email } },
  });
};

export default login;
