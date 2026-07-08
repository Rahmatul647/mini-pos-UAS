import { Request, Response } from "express";
import { loyaltyService } from "../container";

export class CustomerController {
  public static list(req: Request, res: Response): void {
    const keyword = req.query.q as string | undefined;
    const customers = keyword ? loyaltyService.searchCustomers(keyword) : loyaltyService.listCustomers();
    res.json(customers.map((c) => c.toJSON()));
  }

  public static getById(req: Request, res: Response): void {
    const id = Number(req.params.id);
    const customer = loyaltyService.getCustomer(id);
    res.json(customer.toJSON());
  }

  public static register(req: Request, res: Response): void {
    const { name, phone, email } = req.body as { name: string; phone: string; email?: string | null };
    const customer = loyaltyService.registerCustomer(name, phone, email ?? null);
    res.status(201).json(customer.toJSON());
  }

  public static topCustomers(req: Request, res: Response): void {
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    res.json(loyaltyService.getTopCustomers(limit));
  }
}
