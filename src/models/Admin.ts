import { User, Role } from "./User";

export class Admin extends User {
  constructor(id: number, username: string, passwordHash: string, createdAt?: Date, updatedAt?: Date) {
    super(id, username, passwordHash, createdAt, updatedAt);
  }

  public get role(): Role {
    return "ADMIN";
  }

  public canManageProducts(): boolean {
    return true;
  }

  public canViewReports(): boolean {
    return true;
  }
}
