import type { RequestHandler } from "express";

import { AppError } from "@/middlewares/error-handler.js";
import { verifyAccessToken } from "@/utils/token.js";

export const authorize: RequestHandler = (request, _response, next) => {
  const authHeader = request.headers.authorization;

  if (!authHeader) throw new AppError("Unauthorized", 401);

  const token = authHeader.split(" ", 2)[1];

  if (!token) throw new AppError("Unauthorized", 401);

  const { userId } = verifyAccessToken(token);

  request.userId = userId;

  next();
};

export const optAuthorize: RequestHandler = (request, _response, next) => {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    next();
    return;
  }

  const token = authHeader.split(" ", 2)[1];

  const { userId } = verifyAccessToken(token!);

  request.userId = userId;

  next();
};
