import { BaseRepository } from "./BaseRepository";
import { User, Admin, Cashier, Role } from "../models";

interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  role: Role;
  created_at: string;
  updated_at: string;
}

export class UserRepository extends BaseRepository<User> {
  constructor() {
    super();
  }

  /** Factory kecil: baris DB -> instance polymorphic Admin/Cashier yang tepat. */
  private toEntity(row: UserRow): User {
    const created = new Date(row.created_at);
    const updated = new Date(row.updated_at);
    if (row.role === "ADMIN") {
      return new Admin(row.id, row.username, row.password_hash, created, updated);
    }
    return new Cashier(row.id, row.username, row.password_hash, created, updated);
  }

  public findById(id: number): User | null {
    const row = this.db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
    return row ? this.toEntity(row) : null;
  }

  public findByUsername(username: string): User | null {
    const row = this.db.prepare("SELECT * FROM users WHERE username = ?").get(username) as UserRow | undefined;
    return row ? this.toEntity(row) : null;
  }

  public findAll(): User[] {
    const rows = this.db.prepare("SELECT * FROM users ORDER BY username ASC").all() as UserRow[];
    return rows.map((r) => this.toEntity(r));
  }

  public delete(id: number): boolean {
    const info = this.db.prepare("DELETE FROM users WHERE id = ?").run(id);
    return info.changes > 0;
  }
}
