import type { CookieOptions } from "express";

import env from "@/schemas/env/index.js";
import { generateExpiryTime } from "@/utils/expiry-generator.js";

export const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/api/auth",
  maxAge: generateExpiryTime(env.JWT_REFRESH_EXPIRY),
};
