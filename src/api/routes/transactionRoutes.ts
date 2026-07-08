import { Router } from "express";
import { TransactionController } from "../controllers/TransactionController";
import { asyncHandler } from "../errorHandler";

export const transactionRoutes = Router();
transactionRoutes.get("/", asyncHandler(async (req, res) => TransactionController.list(req, res)));
transactionRoutes.post("/checkout", asyncHandler(async (req, res) => TransactionController.checkout(req, res)));
transactionRoutes.get("/:id", asyncHandler(async (req, res) => TransactionController.getById(req, res)));
transactionRoutes.get(
  "/customer/:id",
  asyncHandler(async (req, res) => TransactionController.listByCustomer(req, res))
);
