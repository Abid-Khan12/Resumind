import { type Response, Router } from "express";

export const healthRoute: Router = Router();

healthRoute.get("/", (_, response: Response) => {
  response.status(200).json({
    status: 200,
    message: "Health route working fine",
  });
});
