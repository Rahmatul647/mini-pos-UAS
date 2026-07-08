import { BaseModel } from "./BaseModel";
import { TransactionItem } from "./TransactionItem";
import { ValidationError } from "../errors";

export type TransactionStatus = "SUCCESS" | "CANCELLED" | "PENDING";
export type PaymentMethod = "CASH" | "CARD" | "QRIS";

export class Transaction extends BaseModel {
  private readonly _items: TransactionItem[];
  private readonly _cashierId: number;
  private readonly _paymentMethod: PaymentMethod;
  private _status: TransactionStatus;

  // Field loyalty (modul baru)
  private readonly _customerId: number | null;
  private readonly _discountAmount: number;
  private readonly _pointsRedeemed: number;
  private readonly _pointsEarned: number;

  constructor(params: {
    id: number;
    items: TransactionItem[];
    cashierId: number;
    paymentMethod: PaymentMethod;
    status?: TransactionStatus;
    customerId?: number | null;
    discountAmount?: number;
    pointsRedeemed?: number;
    pointsEarned?: number;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(params.id, params.createdAt, params.updatedAt);
    if (!params.items || params.items.length === 0) {
      throw new ValidationError("Transaksi wajib memiliki minimal 1 item");
    }
    this._items = params.items;
    this._cashierId = params.cashierId;
    this._paymentMethod = params.paymentMethod;
    this._status = params.status ?? "SUCCESS";
    this._customerId = params.customerId ?? null;
    this._discountAmount = params.discountAmount ?? 0;
    this._pointsRedeemed = params.pointsRedeemed ?? 0;
    this._pointsEarned = params.pointsEarned ?? 0;
  }

  public get items(): ReadonlyArray<TransactionItem> {
    return this._items;
  }

  public get cashierId(): number {
    return this._cashierId;
  }

  public get paymentMethod(): PaymentMethod {
    return this._paymentMethod;
  }

  public get status(): TransactionStatus {
    return this._status;
  }

  public get customerId(): number | null {
    return this._customerId;
  }

  public get discountAmount(): number {
    return this._discountAmount;
  }

  public get pointsRedeemed(): number {
    return this._pointsRedeemed;
  }

  public get pointsEarned(): number {
    return this._pointsEarned;
  }

  /** Total sebelum diskon apa pun. */
  public get subtotal(): number {
    return this._items.reduce((sum, item) => sum + item.lineTotal, 0);
  }

  /** Total akhir yang harus dibayar: subtotal - diskon tier - redeem poin. */
  public get totalAmount(): number {
    const total = this.subtotal - this._discountAmount - this._pointsRedeemed;
    return total < 0 ? 0 : total;
  }

  public cancel(): void {
    if (this._status !== "PENDING") {
      throw new ValidationError("Hanya transaksi berstatus PENDING yang bisa dibatalkan");
    }
    this._status = "CANCELLED";
    this.touch();
  }

  public toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      items: this._items.map((i) => i.toJSON()),
      cashierId: this._cashierId,
      paymentMethod: this._paymentMethod,
      status: this._status,
      customerId: this._customerId,
      subtotal: this.subtotal,
      discountAmount: this._discountAmount,
      pointsRedeemed: this._pointsRedeemed,
      pointsEarned: this._pointsEarned,
      totalAmount: this.totalAmount,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
