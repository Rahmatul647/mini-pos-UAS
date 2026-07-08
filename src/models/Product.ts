import { BaseModel } from "./BaseModel";
import { ValidationError } from "../errors";

export class Product extends BaseModel {
  private _name: string;
  private _price: number;
  private _stock: number;
  private readonly _categoryId: number;

  constructor(
    id: number,
    name: string,
    price: number,
    stock: number,
    categoryId: number,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super(id, createdAt, updatedAt);
    this._name = Product.validateName(name);
    this._price = Product.validatePrice(price);
    this._stock = Product.validateStock(stock);
    this._categoryId = categoryId;
  }

  private static validateName(name: string): string {
    if (!name || name.trim().length < 2) {
      throw new ValidationError("Nama produk wajib diisi, minimal 2 karakter");
    }
    return name.trim();
  }

  private static validatePrice(price: number): number {
    if (typeof price !== "number" || price < 0 || Number.isNaN(price)) {
      throw new ValidationError("Harga produk tidak boleh negatif");
    }
    return price;
  }

  private static validateStock(stock: number): number {
    if (typeof stock !== "number" || stock < 0 || !Number.isInteger(stock)) {
      throw new ValidationError("Stok produk harus bilangan bulat >= 0");
    }
    return stock;
  }

  public get name(): string {
    return this._name;
  }

  public set name(value: string) {
    this._name = Product.validateName(value);
    this.touch();
  }

  public get price(): number {
    return this._price;
  }

  public set price(value: number) {
    this._price = Product.validatePrice(value);
    this.touch();
  }

  public get stock(): number {
    return this._stock;
  }

  public get categoryId(): number {
    return this._categoryId;
  }

  /** Mengurangi stok saat penjualan. Melempar error jika stok tidak cukup. */
  public reduceStock(qty: number): void {
    if (qty <= 0) {
      throw new ValidationError("Jumlah pengurangan stok harus lebih dari 0");
    }
    if (qty > this._stock) {
      throw new ValidationError(`Stok produk '${this._name}' tidak mencukupi (sisa ${this._stock})`);
    }
    this._stock -= qty;
    this.touch();
  }

  public addStock(qty: number): void {
    if (qty <= 0) {
      throw new ValidationError("Jumlah penambahan stok harus lebih dari 0");
    }
    this._stock += qty;
    this.touch();
  }

  public toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      name: this._name,
      price: this._price,
      stock: this._stock,
      categoryId: this._categoryId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
