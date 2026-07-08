import { Request, Response } from "express";
import { loyaltyService } from "../container";

export class LoyaltyController {
  public static previewCheckout(req: Request, res: Response): void {
    const { customerId, subtotal, pointsToRedeem } = req.body as {
      customerId: number;
      subtotal: number;
      pointsToRedeem?: number;
    };

    const customer = loyaltyService.getCustomer(customerId);
    const strategy = loyaltyService.getDiscountStrategyFor(customer);
    const discountAmount = strategy.calculateDiscount(subtotal);
    const subtotalAfterDiscount = subtotal - discountAmount;
    const redeem = pointsToRedeem ?? 0;

    loyaltyService.validateRedeem(customer, redeem, subtotalAfterDiscount);

    const totalAfterAll = Math.max(0, subtotalAfterDiscount - redeem);
    const pointsEarned = loyaltyService.calculatePointsEarned(customer, totalAfterAll);

    res.json({
      customer: customer.toJSON(),
      subtotal,
      tierDiscount: discountAmount,
      pointsRedeemed: redeem,
      totalAfterAll,
      pointsEarned,
    });
  }
}
