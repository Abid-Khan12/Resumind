import { Router } from "express";

import login from "@/controllers/auth/login.controller.js";
import logout from "@/controllers/auth/logout.controller.js";
import refreshToken from "@/controllers/auth/refresh-token.controller.js";
import register from "@/controllers/auth/register.controller.js";

export const authRoute: Router = Router();

authRoute.post("/login", login);

authRoute.post("/register", register);

authRoute.post("/logout", logout);

authRoute.get("/refresh-token", refreshToken);
