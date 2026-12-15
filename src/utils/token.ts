import jwt from "jsonwebtoken";
import type { Types } from "mongoose";

import { AppError } from "@/middlewares/error-handler.js";
import env from "@/schemas/env/index.js";
import { generateExpiryTime } from "@/utils/expiry-generator.js";

function generateExpirySeconds(time: string): number {
  return Math.floor(generateExpiryTime(time) / 1000);
}

export const generateAccessToken = (
  userId: Types.ObjectId | string,
): string => {
  return jwt.sign({ userId: userId.toString() }, env.JWT_ACCESS_SECRET, {
    expiresIn: generateExpirySeconds(env.JWT_ACCESS_EXPIRY),
    subject: "accessToken",
  });
};

export const generateRefreshToken = (
  userId: Types.ObjectId | string,
): string => {
  return jwt.sign({ userId: userId.toString() }, env.JWT_REFRESH_SECRET, {
    expiresIn: generateExpirySeconds(env.JWT_REFRESH_EXPIRY),
    subject: "refreshToken",
  });
};

export const verifyAccessToken = (token: string): { userId: string } => {
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: ["HS256"],
    }) as { userId: string };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError("Access token expired", 401);
    }
    throw new AppError("Invalid access token", 401);
  }
};

export const verifyRefreshToken = (token: string): { userId: string } => {
  try {
    return jwt.verify(token, env.JWT_REFRESH_SECRET, {
      algorithms: ["HS256"],
    }) as { userId: string };
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }
};
