/**
 * MembershipTier - hierarki INHERITANCE + POLYMORPHISM baru (LO2 & LO3).
 * Merepresentasikan "level" member. Setiap tier tahu nama dirinya, ambang
 * belanja untuk mencapainya, dan pengali poin yang berlaku untuknya.
 *
 * Catatan desain: kelas ini murni merepresentasikan *aturan tier* (data +
 * aturan kenaikan). Perhitungan diskon Rupiah didelegasikan ke DiscountStrategy
 * (lihat DiscountStrategy.ts) supaya tidak duplikasi dengan Strategy Pattern -
 * MembershipTier menjawab "siapa kamu", DiscountStrategy menjawab "berapa
 * potongannya". Keduanya dihubungkan lewat TierName yang sama.
 */
export type TierName = "REGULAR" | "GOLD" | "VIP";

export abstract class MembershipTier {
  public abstract readonly tierName: TierName;
  public abstract readonly spendingThreshold: number;
  public abstract readonly pointMultiplier: number;

  /** Apakah total belanja tertentu sudah cukup untuk mencapai tier ini. */
  public qualifies(totalSpending: number): boolean {
    return totalSpending >= this.spendingThreshold;
  }

  public describe(): string {
    return `${this.tierName} (min. belanja Rp${this.spendingThreshold.toLocaleString("id-ID")}, poin x${this.pointMultiplier})`;
  }
}

export class RegularTier extends MembershipTier {
  public readonly tierName: TierName = "REGULAR";
  public readonly spendingThreshold = 0;
  public readonly pointMultiplier = 1;
}

export class GoldTier extends MembershipTier {
  public readonly tierName: TierName = "GOLD";
  public readonly spendingThreshold = 1_000_000;
  public readonly pointMultiplier = 1.5;
}

export class VIPTier extends MembershipTier {
  public readonly tierName: TierName = "VIP";
  public readonly spendingThreshold = 5_000_000;
  public readonly pointMultiplier = 2;
}

/**
 * TierRegistry - daftar semua tier terurut dari terendah ke tertinggi.
 * Dipakai LoyaltyService untuk menentukan tier yang tepat berdasarkan
 * totalSpending (LO2/LO3), tanpa if-else string yang tersebar di banyak tempat.
 */
export const TIER_REGISTRY: ReadonlyArray<MembershipTier> = [
  new RegularTier(),
  new GoldTier(),
  new VIPTier(),
];

export function getTierByName(name: TierName): MembershipTier {
  const tier = TIER_REGISTRY.find((t) => t.tierName === name);
  if (!tier) {
    throw new Error(`Tier tidak dikenal: ${name}`);
  }
  return tier;
}

/** Menentukan tier tertinggi yang memenuhi syarat untuk totalSpending tertentu. */
export function resolveTierForSpending(totalSpending: number): MembershipTier {
  const eligible = TIER_REGISTRY.filter((t) => t.qualifies(totalSpending));
  // TIER_REGISTRY sudah terurut naik, jadi tier terakhir yang eligible = tertinggi
  return eligible[eligible.length - 1];
}
