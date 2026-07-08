import { Router } from "express";
import { ProductController } from "../controllers/ProductController";
import { asyncHandler } from "../errorHandler";

export const productRoutes = Router();
productRoutes.get("/", asyncHandler(async (req, res) => ProductController.list(req, res)));
productRoutes.post("/", asyncHandler(async (req, res) => ProductController.create(req, res)));
productRoutes.post("/:id/restock", asyncHandler(async (req, res) => ProductController.restock(req, res)));

export const categoryRoutes = Router();
categoryRoutes.get("/", asyncHandler(async (req, res) => ProductController.listCategories(req, res)));
categoryRoutes.post("/", asyncHandler(async (req, res) => ProductController.createCategory(req, res)));
