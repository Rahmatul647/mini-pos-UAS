import { TierName } from "./MembershipTier";

/**
 * DiscountStrategy - STRATEGY PATTERN baru (LO3), dibuat sendiri dan sengaja
 * dipisah dari PaymentStrategy yang sudah ada. TransactionService.checkout()
 * menerima strategi ini secara polymorphic tanpa tahu tier konkretnya (A.4).
 */
export interface DiscountStrategy {
  readonly tierName: TierName;
  /** Menghitung nominal Rupiah yang dipotong dari subtotal. */
  calculateDiscount(subtotal: number): number;
}

export class RegularDiscount implements DiscountStrategy {
  public readonly tierName: TierName = "REGULAR";
  calculateDiscount(_subtotal: number): number {
    return 0;
  }
}

export class GoldDiscount implements DiscountStrategy {
  public readonly tierName: TierName = "GOLD";
  calculateDiscount(subtotal: number): number {
    return subtotal * 0.05;
  }
}

export class VIPDiscount implements DiscountStrategy {
  public readonly tierName: TierName = "VIP";
  calculateDiscount(subtotal: number): number {
    return subtotal * 0.1;
  }
}

const STRATEGY_MAP: Record<TierName, DiscountStrategy> = {
  REGULAR: new RegularDiscount(),
  GOLD: new GoldDiscount(),
  VIP: new VIPDiscount(),
};

/** Factory kecil untuk mengambil strategi diskon berdasarkan nama tier. */
export function getDiscountStrategy(tierName: TierName): DiscountStrategy {
  return STRATEGY_MAP[tierName];
}
