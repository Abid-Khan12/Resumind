import { inspect } from "node:util";

import winston from "winston";

const isProduction = process.env.NODE_ENV === "production";

const toText = (value: unknown) =>
  typeof value === "string" ? value : inspect(value, { depth: null });

const logger = winston.createLogger({
  level: isProduction ? "info" : "debug",
  format: winston.format.combine(
    winston.format.errors({ stack: true }),
    winston.format.timestamp({ format: "YYYY-MM-DD hh:mm:ss a" }),
    winston.format.printf(({ timestamp, level, message, stack, ...rest }) => {
      const meta = Object.keys(rest).length > 0 ? `\n${toText(rest)}` : "";
      const trace = stack ? `\n${stack}` : "";
      return `[${timestamp}] ${level}: ${toText(message)}${meta}${trace}`;
    }),
    winston.format.colorize({ all: true }),
  ),
  transports: [new winston.transports.Console()],
});

export default logger;
