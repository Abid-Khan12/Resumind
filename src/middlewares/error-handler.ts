import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import multer from "multer";
import { ZodError } from "zod";

import logger from "@/lib/winston.js";
import env from "@/schemas/env/index.js";

interface ErrorResult {
  statusCode: number;
  message: string;
  errors?: unknown;
}

export class AppError extends Error {
  readonly statusCode: number;
  readonly isOperational: boolean;
  readonly details?: unknown;

  constructor(
    message: string,
    statusCode = 500,
    isOperational = true,
    details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;
  }
}

export const validationError = (error: ZodError) =>
  new AppError(
    "Validation failed",
    400,
    true,
    error.issues.map(({ path, message }) => ({
      field: path.join("."),
      message,
    })),
  );

const isProduction = env.NODE_ENV === "production";

function fromAppError(error: AppError): ErrorResult {
  if (isProduction && !error.isOperational) {
    return { statusCode: error.statusCode, message: "Internal server error" };
  }

  return {
    statusCode: error.statusCode,
    message: error.message,
    errors: error.details,
  };
}

function fromMulterError(error: multer.MulterError): ErrorResult {
  return {
    statusCode: error.code === "LIMIT_FILE_SIZE" ? 413 : 400,
    message: error.message,
  };
}

function fromValidationError(
  error: mongoose.Error.ValidationError,
): ErrorResult {
  return {
    statusCode: 400,
    message: "Validation failed",
    errors: Object.values(error.errors).map((item) => ({
      field: item.path,
      message:
        item.name === "CastError" ? `Invalid ${item.path}` : item.message,
    })),
  };
}

function fromDuplicateKeyError(
  error: mongoose.mongo.MongoServerError,
): ErrorResult {
  const field = Object.keys(error.keyValue ?? {})[0] ?? "Value";

  return { statusCode: 409, message: `${field} already exists` };
}

function isJsonParseError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.parse.failed"
  );
}

function normalizeError(error: unknown): ErrorResult {
  if (error instanceof AppError) return fromAppError(error);

  if (error instanceof ZodError) return fromAppError(validationError(error));

  if (error instanceof multer.MulterError) return fromMulterError(error);

  if (error instanceof mongoose.Error.ValidationError) {
    return fromValidationError(error);
  }

  if (error instanceof mongoose.Error.CastError) {
    return { statusCode: 400, message: `Invalid ${error.path}` };
  }

  if (
    error instanceof mongoose.mongo.MongoServerError &&
    error.code === 11_000
  ) {
    return fromDuplicateKeyError(error);
  }

  if (isJsonParseError(error)) {
    return { statusCode: 400, message: "Invalid JSON body" };
  }

  return {
    statusCode: 500,
    message:
      !isProduction && error instanceof Error
        ? error.message
        : "Internal server error",
  };
}

export const errorHandler: ErrorRequestHandler = (
  error,
  request,
  response,
  next,
) => {
  const { statusCode, message, errors } = normalizeError(error);

  logger.error("Request failed", {
    method: request.method,
    path: request.originalUrl,
    err: error,
  });

  if (response.headersSent) return next(error);

  response.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};
