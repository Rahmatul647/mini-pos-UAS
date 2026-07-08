import { BaseModel } from "./BaseModel";
import { ValidationError } from "../errors";
import { TierName } from "./MembershipTier";

/**
 * Customer - domain model baru (LO2): extends BaseModel dengan encapsulation
 * penuh (private field + getter + validasi di setter). Tier TIDAK bisa di-set
 * bebas dari luar (A.2) - hanya lewat method upgradeTier() yang dipanggil
 * LoyaltyService setelah pengecekan ambang.
 */
export class Customer extends BaseModel {
  private _name: string;
  private _phone: string;
  private _email: string | null;
  private _tierName: TierName;
  private _points: number;
  private _totalSpending: number;

  constructor(params: {
    id: number;
    name: string;
    phone: string;
    email?: string | null;
    tierName?: TierName;
    points?: number;
    totalSpending?: number;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(params.id, params.createdAt, params.updatedAt);
    this._name = Customer.validateName(params.name);
    this._phone = Customer.validatePhone(params.phone);
    this._email = Customer.validateEmail(params.email ?? null);
    this._tierName = params.tierName ?? "REGULAR";
    this._points = params.points ?? 0;
    this._totalSpending = params.totalSpending ?? 0;
  }

  private static validateName(name: string): string {
    if (!name || name.trim().length < 3) {
      throw new ValidationError("Nama member wajib diisi, minimal 3 karakter");
    }
    return name.trim();
  }

  private static validatePhone(phone: string): string {
    const digitsOnly = /^[0-9]{10,13}$/;
    if (!phone || !digitsOnly.test(phone.trim())) {
      throw new ValidationError("Nomor HP wajib diisi, 10-13 digit angka");
    }
    return phone.trim();
  }

  private static validateEmail(email: string | null): string | null {
    if (email === null || email.trim() === "") {
      return null;
    }
    if (!email.includes("@")) {
      throw new ValidationError("Format email tidak valid, harus mengandung '@'");
    }
    return email.trim();
  }

  public get name(): string {
    return this._name;
  }

  public set name(value: string) {
    this._name = Customer.validateName(value);
    this.touch();
  }

  public get phone(): string {
    return this._phone;
  }

  public get email(): string | null {
    return this._email;
  }

  public set email(value: string | null) {
    this._email = Customer.validateEmail(value);
    this.touch();
  }

  public get tierName(): TierName {
    return this._tierName;
  }

  public get points(): number {
    return this._points;
  }

  public get totalSpending(): number {
    return this._totalSpending;
  }

  /** Menambah poin (perolehan dari transaksi). Tidak boleh dipanggil dengan nilai negatif. */
  public earnPoints(amount: number): void {
    if (amount < 0) {
      throw new ValidationError("Poin yang diperoleh tidak boleh negatif");
    }
    this._points += Math.floor(amount);
    this.touch();
  }

  /** Mengurangi poin saat redeem. Melempar error jika saldo tidak cukup. */
  public redeemPoints(amount: number): void {
    if (amount < 0) {
      throw new ValidationError("Poin yang di-redeem tidak boleh negatif");
    }
    if (amount > this._points) {
      throw new ValidationError(
        `Poin tidak mencukupi. Saldo poin ${this._name}: ${this._points}, diminta: ${amount}`
      );
    }
    this._points -= amount;
    this.touch();
  }

  public addSpending(amount: number): void {
    if (amount < 0) {
      throw new ValidationError("Nominal belanja tidak boleh negatif");
    }
    this._totalSpending += amount;
    this.touch();
  }

  /**
   * Menaikkan tier member. Business rule "tier hanya naik, tidak pernah turun"
   * dan keputusan KAPAN naik ada di LoyaltyService (A.6) - method ini hanya
   * mengeksekusi perubahan state setelah keputusan dibuat, dan tetap menjaga
   * invariant "tidak boleh turun" di titik akhir sebagai pengaman ganda.
   */
  public upgradeTier(newTier: TierName): void {
    const order: TierName[] = ["REGULAR", "GOLD", "VIP"];
    if (order.indexOf(newTier) < order.indexOf(this._tierName)) {
      throw new ValidationError("Tier member tidak boleh diturunkan");
    }
    this._tierName = newTier;
    this.touch();
  }

  public toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      name: this._name,
      phone: this._phone,
      email: this._email,
      tierName: this._tierName,
      points: this._points,
      totalSpending: this._totalSpending,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
