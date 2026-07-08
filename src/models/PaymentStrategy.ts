/**
 * PaymentStrategy - contoh Strategy Pattern EXISTING (dari Praktikum).
 * DiscountStrategy (modul loyalty baru) sengaja dibuat terpisah & tidak
 * meniru interface ini, sesuai arahan proyek akhir.
 */
export interface PaymentStrategy {
  readonly methodName: string;
  pay(amount: number): { success: boolean; reference: string };
}

export class CashPayment implements PaymentStrategy {
  readonly methodName = "CASH";
  pay(_amount: number): { success: boolean; reference: string } {
    return { success: true, reference: `CASH-${Date.now()}` };
  }
}

export class CardPayment implements PaymentStrategy {
  readonly methodName = "CARD";
  pay(_amount: number): { success: boolean; reference: string } {
    return { success: true, reference: `CARD-${Date.now()}` };
  }
}

export class QrisPayment implements PaymentStrategy {
  readonly methodName = "QRIS";
  pay(_amount: number): { success: boolean; reference: string } {
    return { success: true, reference: `QRIS-${Date.now()}` };
  }
}
