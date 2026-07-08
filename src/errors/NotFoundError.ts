import { AppError } from "./AppError";

export class NotFoundError extends AppError {
  constructor(entity: string, identifier: string | number) {
    super(`${entity} dengan identifier '${identifier}' tidak ditemukan`, 404, "NOT_FOUND");
  }
}
