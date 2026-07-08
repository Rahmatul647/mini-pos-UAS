import { ProductRepository, TransactionRepository } from "../repositories";
import { LoyaltyService } from "./LoyaltyService";
import { Transaction, TransactionItem, PaymentMethod } from "../models";
import { ValidationError, NotFoundError } from "../errors";

export interface CheckoutItemInput {
  productId: number;
  quantity: number;
}

export interface CheckoutInput {
  items: CheckoutItemInput[];
  cashierId: number;
  paymentMethod: PaymentMethod;
  customerId?: number | null;
  pointsToRedeem?: number;
}

/**
 * TransactionService - existing service (checkout), sekarang dikomposisi dengan
 * LoyaltyService (LO4: fitur baru menembus semua layer lewat integrasi di sini,
 * bukan menduplikasi logic loyalty di sini). Urutan hitung sesuai A.4:
 * subtotal -> potong diskon tier -> potong redeem poin -> total bayar.
 */
export class TransactionService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly transactionRepository: TransactionRepository,
    private readonly loyaltyService: LoyaltyService
  ) {}

  public checkout(input: CheckoutInput): Transaction {
    if (!input.items || input.items.length === 0) {
      throw new ValidationError("Checkout wajib memiliki minimal 1 item");
    }

    // 1) Validasi produk & susun item transaksi
    const products = input.items.map((line) => {
      const product = this.productRepository.findById(line.productId);
      if (!product) throw new NotFoundError("Produk", line.productId);
      return { product, quantity: line.quantity };
    });

    const items: TransactionItem[] = products.map(
      ({ product, quantity }) => new TransactionItem(product.id, product.name, product.price, quantity)
    );
    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);

    // 2) Diskon tier (polymorphic via DiscountStrategy) + redeem poin, hanya jika ada customer
    let discountAmount = 0;
    let pointsRedeemed = 0;
    let pointsEarned = 0;
    const customerId = input.customerId ?? null;

    if (customerId !== null) {
      const customer = this.loyaltyService.getCustomer(customerId);
      const strategy = this.loyaltyService.getDiscountStrategyFor(customer);
      discountAmount = strategy.calculateDiscount(subtotal);

      const subtotalAfterTierDiscount = subtotal - discountAmount;
      pointsRedeemed = input.pointsToRedeem ?? 0;
      this.loyaltyService.validateRedeem(customer, pointsRedeemed, subtotalAfterTierDiscount);

      const totalAfterAll = Math.max(0, subtotalAfterTierDiscount - pointsRedeemed);
      pointsEarned = this.loyaltyService.calculatePointsEarned(customer, totalAfterAll);
    } else if (input.pointsToRedeem && input.pointsToRedeem > 0) {
      throw new ValidationError("Redeem poin hanya berlaku untuk transaksi dengan member");
    }

    // 3) Kurangi stok (divalidasi di dalam model Product.reduceStock)
    for (const { product, quantity } of products) {
      product.reduceStock(quantity);
      this.productRepository.update(product);
    }

    // 4) Simpan transaksi + item secara atomik
    const transaction = this.transactionRepository.create({
      items,
      cashierId: input.cashierId,
      paymentMethod: input.paymentMethod,
      customerId,
      discountAmount,
      pointsRedeemed,
      pointsEarned,
    });

    // 5) Terapkan efek loyalty HANYA setelah transaksi tercatat SUCCESS (A.3: transaksi gagal = 0 poin)
    if (customerId !== null) {
      this.loyaltyService.applySuccessfulPurchase(
        customerId,
        transaction.totalAmount,
        pointsRedeemed,
        pointsEarned
      );
    }

    return transaction;
  }

  public listTransactions(): Transaction[] {
    return this.transactionRepository.findAll();
  }

  public getTransaction(id: number): Transaction {
    const trx = this.transactionRepository.findById(id);
    if (!trx) throw new NotFoundError("Transaksi", id);
    return trx;
  }

  public listTransactionsByCustomer(customerId: number): Transaction[] {
    return this.transactionRepository.findByCustomerId(customerId);
  }
}
