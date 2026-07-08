import { Request, Response } from "express";
import { transactionService } from "../container";
import { CheckoutInput } from "../../services/TransactionService";

export class TransactionController {
  public static checkout(req: Request, res: Response): void {
    const input = req.body as CheckoutInput;
    const transaction = transactionService.checkout(input);
    res.status(201).json(transaction.toJSON());
  }

  public static list(_req: Request, res: Response): void {
    res.json(transactionService.listTransactions().map((t) => t.toJSON()));
  }

  public static getById(req: Request, res: Response): void {
    const id = Number(req.params.id);
    res.json(transactionService.getTransaction(id).toJSON());
  }

  public static listByCustomer(req: Request, res: Response): void {
    const customerId = Number(req.params.id);
    res.json(transactionService.listTransactionsByCustomer(customerId).map((t) => t.toJSON()));
  }
}
