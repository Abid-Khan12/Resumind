import { createServer } from "node:http";

import app from "@/index.js";
import { connectDB, disconnectDB } from "@/lib/mongoose.js";
import logger from "@/lib/winston.js";
import env from "@/schemas/env/index.js";

const server = createServer(app);

const startServer = async () => {
  try {
    await connectDB();

    server.listen(env.PORT, () => {
      logger.info(`Server is running at: http://localhost:${env.PORT}`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exitCode = 1;
  }
};

const handleServerShutDown = async (signal: string) => {
  logger.info(`${signal} received. Shutting down server...`);

  server.close(async (error) => {
    if (error) {
      logger.error("Error closing HTTP server:", error);
      process.exitCode = 1;
    }

    try {
      await disconnectDB();
      logger.info("Server shutdown completed successfully.");
    } catch (error) {
      logger.error("Error disconnecting database:", error);
      process.exitCode = 1;
    }
  });
};

process.on("SIGINT", () => handleServerShutDown("SIGINT"));
process.on("SIGTERM", () => handleServerShutDown("SIGTERM"));

await startServer();
