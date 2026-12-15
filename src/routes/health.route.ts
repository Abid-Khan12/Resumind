import { type Response, Router } from "express";
import mongoose from "mongoose";

export const healthRoute: Router = Router();

healthRoute.get("/", async (_request, response: Response) => {
  const databaseState = mongoose.connection.readyState;
  let database: "connected" | "disconnected" | "connecting";
  if (databaseState === 1) {
    database = "connected";
  } else if (databaseState === 2) {
    database = "connecting";
  } else {
    database = "disconnected";
  }

  response.status(databaseState === 1 ? 200 : 503).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    database,
    version: process.env.npm_package_version ?? "unknown",
  });
});
