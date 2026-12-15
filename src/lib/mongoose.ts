import mongoose, { type ConnectOptions } from "mongoose";

import logger from "@/lib/winston.js";
import env from "@/schemas/env/index.js";

const clientOptions: ConnectOptions = {
  dbName: "resume-analyzer-db",
  appName: "resume-analyzer",
  serverApi: {
    version: "1",
    strict: true,
    deprecationErrors: true,
  },
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45_000,
  autoIndex: env.NODE_ENV !== "production",
};

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGO_URI, clientOptions);

    logger.info("DB connected successfully");
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    logger.error("Error connecting to database", error);
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await mongoose.disconnect();

    logger.warn("DB disconnected successfully");
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    logger.error("Error disconnecting from database", error);
  }
};
