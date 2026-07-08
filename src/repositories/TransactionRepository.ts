import { BaseRepository } from "./BaseRepository";
import { Transaction, TransactionItem, PaymentMethod, TransactionStatus } from "../models";

interface TransactionRow {
  id: number;
  cashier_id: number;
  payment_method: PaymentMethod;
  status: TransactionStatus;
  customer_id: number | null;
  discount_amount: number;
  points_redeemed: number;
  points_earned: number;
  created_at: string;
  updated_at: string;
}

interface TransactionItemRow {
  transaction_id: number;
  product_id: number;
  product_name: string;
  price: number;
  quantity: number;
}

export class TransactionRepository extends BaseRepository<Transaction> {
  constructor() {
    super();
  }

  private toEntity(row: TransactionRow, itemRows: TransactionItemRow[]): Transaction {
    const items = itemRows.map(
      (i) => new TransactionItem(i.product_id, i.product_name, i.price, i.quantity)
    );
    return new Transaction({
      id: row.id,
      items,
      cashierId: row.cashier_id,
      paymentMethod: row.payment_method,
      status: row.status,
      customerId: row.customer_id,
      discountAmount: row.discount_amount,
      pointsRedeemed: row.points_redeemed,
      pointsEarned: row.points_earned,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    });
  }

  public findById(id: number): Transaction | null {
    const row = this.db.prepare("SELECT * FROM transactions WHERE id = ?").get(id) as
      | TransactionRow
      | undefined;
    if (!row) return null;
    const itemRows = this.db
      .prepare("SELECT * FROM transaction_items WHERE transaction_id = ?")
      .all(id) as TransactionItemRow[];
    return this.toEntity(row, itemRows);
  }

  public findAll(): Transaction[] {
    const rows = this.db.prepare("SELECT * FROM transactions ORDER BY created_at DESC").all() as TransactionRow[];
    return rows.map((row) => {
      const itemRows = this.db
        .prepare("SELECT * FROM transaction_items WHERE transaction_id = ?")
        .all(row.id) as TransactionItemRow[];
      return this.toEntity(row, itemRows);
    });
  }

  public findByCustomerId(customerId: number): Transaction[] {
    const rows = this.db
      .prepare("SELECT * FROM transactions WHERE customer_id = ? ORDER BY created_at DESC")
      .all(customerId) as TransactionRow[];
    return rows.map((row) => {
      const itemRows = this.db
        .prepare("SELECT * FROM transaction_items WHERE transaction_id = ?")
        .all(row.id) as TransactionItemRow[];
      return this.toEntity(row, itemRows);
    });
  }

  /**
   * Menyimpan transaksi baru beserta item-nya secara atomik (satu DB transaction).
   * Dipakai TransactionService.checkout() supaya header + detail konsisten.
   */
  public create(params: {
    items: TransactionItem[];
    cashierId: number;
    paymentMethod: PaymentMethod;
    customerId: number | null;
    discountAmount: number;
    pointsRedeemed: number;
    pointsEarned: number;
  }): Transaction {
    const now = new Date().toISOString();

    const runInTransaction = this.db.transaction(() => {
      const info = this.db
        .prepare(
          `INSERT INTO transactions
           (cashier_id, payment_method, status, customer_id, discount_amount, points_redeemed, points_earned, created_at, updated_at)
           VALUES (?, ?, 'SUCCESS', ?, ?, ?, ?, ?, ?)`
        )
        .run(
          params.cashierId,
          params.paymentMethod,
          params.customerId,
          params.discountAmount,
          params.pointsRedeemed,
          params.pointsEarned,
          now,
          now
        );

      const transactionId = Number(info.lastInsertRowid);
      const insertItem = this.db.prepare(
        `INSERT INTO transaction_items (transaction_id, product_id, product_name, price, quantity)
         VALUES (?, ?, ?, ?, ?)`
      );
      for (const item of params.items) {
        insertItem.run(transactionId, item.productId, item.productName, item.price, item.quantity);
      }
      return transactionId;
    });

    const transactionId = runInTransaction();
    return this.findById(transactionId) as Transaction;
  }

  public delete(id: number): boolean {
    const info = this.db.prepare("DELETE FROM transactions WHERE id = ?").run(id);
    return info.changes > 0;
  }
}
