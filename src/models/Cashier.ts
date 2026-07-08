import { User, Role } from "./User";

export class Cashier extends User {
  constructor(id: number, username: string, passwordHash: string, createdAt?: Date, updatedAt?: Date) {
    super(id, username, passwordHash, createdAt, updatedAt);
  }

  public get role(): Role {
    return "CASHIER";
  }

  public canManageProducts(): boolean {
    return false;
  }

  public canViewReports(): boolean {
    return false;
  }
}
