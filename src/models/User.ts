import { BaseModel } from "./BaseModel";
import { ValidationError } from "../errors";

export type Role = "ADMIN" | "CASHIER";

/**
 * User - kelas abstrak dasar untuk semua pengguna sistem.
 * Contoh inheritance & polymorphism EXISTING (dari Praktikum): Admin & Cashier
 * mewarisi User dan mengimplementasikan permission-nya masing-masing.
 */
export abstract class User extends BaseModel {
  private _username: string;
  private _passwordHash: string;

  protected constructor(
    id: number,
    username: string,
    passwordHash: string,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super(id, createdAt, updatedAt);
    this._username = User.validateUsername(username);
    this._passwordHash = passwordHash;
  }

  private static validateUsername(username: string): string {
    if (!username || username.trim().length < 3) {
      throw new ValidationError("Username wajib diisi, minimal 3 karakter");
    }
    return username.trim();
  }

  public get username(): string {
    return this._username;
  }

  public get passwordHash(): string {
    return this._passwordHash;
  }

  public abstract get role(): Role;

  /** Polymorphism: tiap role punya aturan izin akses berbeda. */
  public abstract canManageProducts(): boolean;
  public abstract canViewReports(): boolean;

  public toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      username: this._username,
      role: this.role,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
