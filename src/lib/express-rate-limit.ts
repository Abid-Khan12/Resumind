import type { RateLimitRequestHandler } from "express-rate-limit";
import { rateLimit } from "express-rate-limit";

type LimiterOptions = {
  windowMs: number;
  limit: number;
  message: string;
};

const createLimiter = ({
  windowMs,
  limit,
  message,
}: LimiterOptions): RateLimitRequestHandler =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: (request) => request.path === "/health",
    handler: (request, response, _next, options) => {
      console.warn("Rate limit exceeded", {
        ip: request.ip,
        path: request.path,
      });
      response.status(options.statusCode).json({ error: message });
    },
  });

export const globalLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 50,
  message: "Too many requests, please try again later.",
});

export const authLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 10,
  message: "Too many attempts, please try again later.",
});
