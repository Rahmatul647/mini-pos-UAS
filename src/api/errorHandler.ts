import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.toJSON() });
    return;
  }
  console.error("Unexpected error:", err);
  res.status(500).json({ error: { name: "InternalServerError", message: "Terjadi kesalahan pada server" } });
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void> | void
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
