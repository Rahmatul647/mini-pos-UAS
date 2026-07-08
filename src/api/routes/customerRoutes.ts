import { Router } from "express";
import { CustomerController } from "../controllers/CustomerController";
import { asyncHandler } from "../errorHandler";

/** Routes BARU modul Membership & Loyalty. */
export const customerRoutes = Router();
customerRoutes.get("/top", asyncHandler(async (req, res) => CustomerController.topCustomers(req, res)));
customerRoutes.get("/", asyncHandler(async (req, res) => CustomerController.list(req, res)));
customerRoutes.get("/:id", asyncHandler(async (req, res) => CustomerController.getById(req, res)));
customerRoutes.post("/", asyncHandler(async (req, res) => CustomerController.register(req, res)));
