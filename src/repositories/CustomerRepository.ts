import { BaseRepository } from "./BaseRepository";
import { Customer, TierName } from "../models";
import { ConflictError } from "../errors";

interface CustomerRow {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  tier: TierName;
  points: number;
  total_spending: number;
  created_at: string;
  updated_at: string;
}

/**
 * CustomerRepository - Repository BARU (LO4) untuk modul Membership & Loyalty.
 * Semua query memakai prepared statements bergaya BaseRepository existing,
 * menjaga konsistensi arsitektur dengan repository lama (LO5).
 */
export class CustomerRepository extends BaseRepository<Customer> {
  constructor() {
    super();
  }

  private toEntity(row: CustomerRow): Customer {
    return new Customer({
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      tierName: row.tier,
      points: row.points,
      totalSpending: row.total_spending,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    });
  }

  public findById(id: number): Customer | null {
    const row = this.db.prepare("SELECT * FROM customers WHERE id = ?").get(id) as CustomerRow | undefined;
    return row ? this.toEntity(row) : null;
  }

  public findByPhone(phone: string): Customer | null {
    const row = this.db.prepare("SELECT * FROM customers WHERE phone = ?").get(phone) as
      | CustomerRow
      | undefined;
    return row ? this.toEntity(row) : null;
  }

  public findAll(): Customer[] {
    const rows = this.db.prepare("SELECT * FROM customers ORDER BY name ASC").all() as CustomerRow[];
    return rows.map((r) => this.toEntity(r));
  }

  /** Cari berdasarkan nama atau nomor HP (perilaku A.1: bisa cari by nama/no HP). */
  public search(keyword: string): Customer[] {
    const like = `%${keyword}%`;
    const rows = this.db
      .prepare("SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? ORDER BY name ASC")
      .all(like, like) as CustomerRow[];
    return rows.map((r) => this.toEntity(r));
  }

  /** Laporan top customers (A.7) - urut totalSpending desc, dibatasi limit. */
  public findTopCustomers(limit: number): Customer[] {
    const rows = this.db
      .prepare("SELECT * FROM customers ORDER BY total_spending DESC LIMIT ?")
      .all(limit) as CustomerRow[];
    return rows.map((r) => this.toEntity(r));
  }

  public create(name: string, phone: string, email: string | null): Customer {
    const existing = this.findByPhone(phone);
    if (existing) {
      throw new ConflictError(`Nomor HP '${phone}' sudah terdaftar untuk member lain`);
    }
    const now = new Date().toISOString();
    const info = this.db
      .prepare(
        `INSERT INTO customers (name, phone, email, tier, points, total_spending, created_at, updated_at)
         VALUES (?, ?, ?, 'REGULAR', 0, 0, ?, ?)`
      )
      .run(name, phone, email, now, now);
    return this.findById(Number(info.lastInsertRowid)) as Customer;
  }

  /** Menyimpan kembali state Customer (poin, tier, totalSpending) setelah dimutasi di service layer. */
  public update(customer: Customer): void {
    this.db
      .prepare(
        `UPDATE customers
         SET name = ?, email = ?, tier = ?, points = ?, total_spending = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        customer.name,
        customer.email,
        customer.tierName,
        customer.points,
        customer.totalSpending,
        new Date().toISOString(),
        customer.id
      );
  }

  public delete(id: number): boolean {
    const info = this.db.prepare("DELETE FROM customers WHERE id = ?").run(id);
    return info.changes > 0;
  }
}
