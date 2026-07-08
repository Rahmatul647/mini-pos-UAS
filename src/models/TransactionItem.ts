import { ValidationError } from "../errors";

/** Value object - satu baris item di dalam transaksi. */
export class TransactionItem {
  private readonly _productId: number;
  private readonly _productName: string;
  private readonly _price: number;
  private readonly _quantity: number;

  constructor(productId: number, productName: string, price: number, quantity: number) {
    if (quantity <= 0) {
      throw new ValidationError("Quantity item transaksi harus lebih dari 0");
    }
    if (price < 0) {
      throw new ValidationError("Harga item transaksi tidak boleh negatif");
    }
    this._productId = productId;
    this._productName = productName;
    this._price = price;
    this._quantity = quantity;
  }

  public get productId(): number {
    return this._productId;
  }

  public get productName(): string {
    return this._productName;
  }

  public get price(): number {
    return this._price;
  }

  public get quantity(): number {
    return this._quantity;
  }

  public get lineTotal(): number {
    return this._price * this._quantity;
  }

  public toJSON(): Record<string, unknown> {
    return {
      productId: this._productId,
      productName: this._productName,
      price: this._price,
      quantity: this._quantity,
      lineTotal: this.lineTotal,
    };
  }
}
