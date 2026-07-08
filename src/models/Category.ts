import { BaseModel } from "./BaseModel";
import { ValidationError } from "../errors";

export class Category extends BaseModel {
  private _name: string;

  constructor(id: number, name: string, createdAt?: Date, updatedAt?: Date) {
    super(id, createdAt, updatedAt);
    this._name = Category.validateName(name);
  }

  private static validateName(name: string): string {
    if (!name || name.trim().length < 2) {
      throw new ValidationError("Nama kategori wajib diisi, minimal 2 karakter");
    }
    return name.trim();
  }

  public get name(): string {
    return this._name;
  }

  public set name(value: string) {
    this._name = Category.validateName(value);
    this.touch();
  }

  public toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      name: this._name,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
