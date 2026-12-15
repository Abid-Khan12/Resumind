import { exit } from "node:process";

import z from "zod";

import logger from "@/lib/winston.js";

const environmentSchema = z.object({
  PORT: z.coerce.number(),
  NODE_ENV: z.enum(["development", "production"]),
  JWT_REFRESH_SECRET: z.string().nonempty(),
  JWT_ACCESS_SECRET: z.string().nonempty(),
  JWT_REFRESH_EXPIRY: z.string().nonempty(),
  JWT_ACCESS_EXPIRY: z.string().nonempty(),
  MONGO_URI: z.url().nonempty(),
  OPENROUTER_API_KEY: z.string().nonempty(),
  OPENROUTER_BASE_URL: z.string().nonempty(),
  OPENROUTER_PRIMARY_MODEL: z.string().nonempty(),
  OPENROUTER_FALLBACK_MODEL: z.string().nonempty(),
  RESUME_ENCRYPTION_KEY: z.string().nonempty(),
});

const environment = environmentSchema.safeParse(process.env);

if (!environment.success) {
  const issues = environment.error.issues.map(({ path, message }) => ({
    path: path.join("."),
    message,
  }));

  logger.error("Invalid environment variables", { ...issues });
  exit(1);
}

export default environment.data;
