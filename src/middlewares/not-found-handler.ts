import type { RequestHandler } from "express";

export const notFoundHandler: RequestHandler = (request, response) => {
  console.warn("Route not found", {
    method: request.method,
    path: request.originalUrl,
  });
  response.status(404).json({
    status: "Not Found",
    message: `Cannot ${request.method} ${request.originalUrl}`,
  });
};
