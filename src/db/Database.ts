import path from "path";
import Database from "better-sqlite3";

export class DatabaseConnection {
  private static instance: DatabaseConnection | null = null;
  private readonly db: Database.Database;

  private constructor(filePath: string) {
    this.db = new Database(filePath);
    this.db.pragma("journal_mode = WAL");
    this.db.pragma("foreign_keys = ON");
  }

  public static getInstance(filePath?: string): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      const dbPath = filePath ?? path.join(process.cwd(), "data", "minipos.db");
      DatabaseConnection.instance = new DatabaseConnection(dbPath);
      DatabaseConnection.instance.migrate();
    }
    return DatabaseConnection.instance;
  }

  public get connection(): Database.Database {
    return this.db;
  }

  private migrate(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0,
        category_id INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (category_id) REFERENCES categories(id)
      );

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('ADMIN','CASHIER')),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      -- Tabel baru modul Membership & Loyalty
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL UNIQUE,
        email TEXT,
        tier TEXT NOT NULL DEFAULT 'REGULAR' CHECK (tier IN ('REGULAR','GOLD','VIP')),
        points INTEGER NOT NULL DEFAULT 0,
        total_spending REAL NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cashier_id INTEGER NOT NULL,
        payment_method TEXT NOT NULL CHECK (payment_method IN ('CASH','CARD','QRIS')),
        status TEXT NOT NULL DEFAULT 'SUCCESS' CHECK (status IN ('SUCCESS','CANCELLED','PENDING')),
        customer_id INTEGER,
        discount_amount REAL NOT NULL DEFAULT 0,
        points_redeemed INTEGER NOT NULL DEFAULT 0,
        points_earned INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (cashier_id) REFERENCES users(id),
        FOREIGN KEY (customer_id) REFERENCES customers(id)
      );

      CREATE TABLE IF NOT EXISTS transaction_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transaction_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        product_name TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL,
        FOREIGN KEY (transaction_id) REFERENCES transactions(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      );

      CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
      CREATE INDEX IF NOT EXISTS idx_transactions_customer ON transactions(customer_id);
      CREATE INDEX IF NOT EXISTS idx_transaction_items_txn ON transaction_items(transaction_id);
    `);

    this.seed();
  }

  private seed(): void {
    const categoryCount = this.db.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number };
    if (categoryCount.c > 0) return;

    const now = new Date().toISOString();
    const insertCategory = this.db.prepare(
      "INSERT INTO categories (name, created_at, updated_at) VALUES (?, ?, ?)"
    );
    const foodId = insertCategory.run("Makanan", now, now).lastInsertRowid;
    const drinkId = insertCategory.run("Minuman", now, now).lastInsertRowid;
    const householdId = insertCategory.run("Kebutuhan Rumah Tangga", now, now).lastInsertRowid;

    const insertProduct = this.db.prepare(
      "INSERT INTO products (name, price, stock, category_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
    );
    insertProduct.run("Indomie Goreng", 3500, 100, foodId, now, now);
    insertProduct.run("Roti Tawar", 15000, 40, foodId, now, now);
    insertProduct.run("Aqua 600ml", 4000, 150, drinkId, now, now);
    insertProduct.run("Teh Botol", 5000, 80, drinkId, now, now);
    insertProduct.run("Sabun Mandi", 8000, 60, householdId, now, now);
    insertProduct.run("Deterjen 1kg", 22000, 30, householdId, now, now);

    const insertUser = this.db.prepare(
      "INSERT INTO users (username, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
    );
    insertUser.run("admin", hashPasswordForSeed("admin123"), "ADMIN", now, now);
    insertUser.run("kasir", hashPasswordForSeed("kasir123"), "CASHIER", now, now);

    const insertCustomer = this.db.prepare(
      `INSERT INTO customers (name, phone, email, tier, points, total_spending, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    insertCustomer.run("Budi Santoso", "081234567890", "budi@example.com", "REGULAR", 0, 0, now, now);
    insertCustomer.run("Siti Aminah", "082345678901", null, "GOLD", 1200, 1_250_000, now, now);
  }
}

function hashPasswordForSeed(plain: string): string {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const crypto = require("crypto") as typeof import("crypto");
  return crypto.createHash("sha256").update(plain).digest("hex");
}
