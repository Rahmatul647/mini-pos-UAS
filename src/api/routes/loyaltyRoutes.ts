import { Router } from "express";
import { LoyaltyController } from "../controllers/LoyaltyController";
import { asyncHandler } from "../errorHandler";

export const loyaltyRoutes = Router();
loyaltyRoutes.post(
  "/preview",
  asyncHandler(async (req, res) => LoyaltyController.previewCheckout(req, res))
);
