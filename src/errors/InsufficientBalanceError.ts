import { AppError } from "./AppError";

export class InsufficientBalanceError extends AppError {
  constructor(message: string) {
    super(message, 422, "INSUFFICIENT_BALANCE");
  }
}
