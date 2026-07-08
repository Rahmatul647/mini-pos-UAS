import { Request, Response } from "express";
import { productService } from "../container";

export class ProductController {
  public static list(_req: Request, res: Response): void {
    res.json(productService.listProducts().map((p) => p.toJSON()));
  }

  public static listCategories(_req: Request, res: Response): void {
    res.json(productService.listCategories().map((c) => c.toJSON()));
  }

  public static create(req: Request, res: Response): void {
    const { name, price, stock, categoryId } = req.body as {
      name: string;
      price: number;
      stock: number;
      categoryId: number;
    };
    const product = productService.createProduct(name, price, stock, categoryId);
    res.status(201).json(product.toJSON());
  }

  public static createCategory(req: Request, res: Response): void {
    const { name } = req.body as { name: string };
    const category = productService.createCategory(name);
    res.status(201).json(category.toJSON());
  }

  public static restock(req: Request, res: Response): void {
    const id = Number(req.params.id);
    const { qty } = req.body as { qty: number };
    const product = productService.restockProduct(id, qty);
    res.json(product.toJSON());
  }
}
