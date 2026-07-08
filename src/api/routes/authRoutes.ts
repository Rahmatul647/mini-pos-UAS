import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { asyncHandler } from "../errorHandler";

export const authRoutes = Router();
authRoutes.post("/login", asyncHandler(async (req, res) => AuthController.login(req, res)));
