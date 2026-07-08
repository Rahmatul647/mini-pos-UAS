import { CustomerRepository } from "../repositories";
import { Customer, DiscountStrategy, getDiscountStrategy, resolveTierForSpending } from "../models";
import { NotFoundError, ValidationError } from "../errors";

/**
 * LoyaltyService - Service BARU (LO4) untuk modul Membership & Loyalty.
 * Semua business logic tier/poin/diskon terpusat di sini (bukan di
 * Repository maupun View, sesuai Persyaratan Umum #2 "Business logic ada
 * di Service"). Menerima CustomerRepository lewat constructor injection,
 * konsisten dengan pola DI service existing (LO5).
 */
export class LoyaltyService {
  constructor(private readonly customerRepository: CustomerRepository) {}

  public registerCustomer(name: string, phone: string, email: string | null): Customer {
    return this.customerRepository.create(name, phone, email);
  }

  public getCustomer(id: number): Customer {
    const customer = this.customerRepository.findById(id);
    if (!customer) throw new NotFoundError("Member", id);
    return customer;
  }

  public findCustomerByPhone(phone: string): Customer | null {
    return this.customerRepository.findByPhone(phone);
  }

  public searchCustomers(keyword: string): Customer[] {
    return this.customerRepository.search(keyword);
  }

  public listCustomers(): Customer[] {
    return this.customerRepository.findAll();
  }

  /** Mengambil DiscountStrategy yang sesuai tier member saat ini (A.4, polymorphic). */
  public getDiscountStrategyFor(customer: Customer): DiscountStrategy {
    return getDiscountStrategy(customer.tierName);
  }

  /** A.3: poin = floor(totalBayarSetelahDiskon / 1000) x pengali tier. */
  public calculatePointsEarned(customer: Customer, amountAfterDiscount: number): number {
    const strategy = resolveTierForSpending(customer.totalSpending);
    return Math.floor(amountAfterDiscount / 1000) * strategy.pointMultiplier;
  }

  /** A.5: validasi redeem poin. Dipanggil sebelum checkout final untuk memastikan saldo cukup. */
  public validateRedeem(customer: Customer, pointsToRedeem: number, subtotalAfterTierDiscount: number): void {
    if (pointsToRedeem < 0) {
      throw new ValidationError("Poin yang di-redeem tidak boleh negatif");
    }
    if (pointsToRedeem > customer.points) {
      throw new ValidationError(
        `Poin tidak mencukupi. Saldo poin ${customer.name}: ${customer.points}`
      );
    }
    if (pointsToRedeem > subtotalAfterTierDiscount) {
      throw new ValidationError("Redeem poin tidak boleh membuat total bayar menjadi negatif");
    }
  }

  /**
   * Dipanggil TransactionService SETELAH transaksi berhasil disimpan (SUCCESS).
   * Menerapkan: kurangi poin redeem, tambah poin earned, tambah totalSpending,
   * lalu cek auto-upgrade tier (A.6) - tier hanya naik, dicek di sini bukan di model.
   */
  public applySuccessfulPurchase(
    customerId: number,
    amountAfterDiscount: number,
    pointsRedeemed: number,
    pointsEarned: number
  ): Customer {
    const customer = this.getCustomer(customerId);

    if (pointsRedeemed > 0) {
      customer.redeemPoints(pointsRedeemed);
    }
    customer.earnPoints(pointsEarned);
    customer.addSpending(amountAfterDiscount);

    const eligibleTier = resolveTierForSpending(customer.totalSpending);
    if (eligibleTier.tierName !== customer.tierName) {
      customer.upgradeTier(eligibleTier.tierName);
    }

    this.customerRepository.update(customer);
    return customer;
  }

  /** A.7: Top customers, wajib pakai collection operations (sort/slice/map), tanpa loop manual. */
  public getTopCustomers(limit = 10): Array<Record<string, unknown>> {
    return this.customerRepository
      .findAll()
      .slice()
      .sort((a, b) => b.totalSpending - a.totalSpending)
      .slice(0, limit)
      .map((c) => ({
        name: c.name,
        tier: c.tierName,
        totalSpending: c.totalSpending,
        points: c.points,
      }));
  }
}
