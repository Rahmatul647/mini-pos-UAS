import { BaseRepository } from "./BaseRepository";
import { Product } from "../models";

interface ProductRow {
  id: number;
  name: string;
  price: number;
  stock: number;
  category_id: number;
  created_at: string;
  updated_at: string;
}

export class ProductRepository extends BaseRepository<Product> {
  constructor() {
    super();
  }

  private toEntity(row: ProductRow): Product {
    return new Product(
      row.id,
      row.name,
      row.price,
      row.stock,
      row.category_id,
      new Date(row.created_at),
      new Date(row.updated_at)
    );
  }

  public findById(id: number): Product | null {
    const row = this.db.prepare("SELECT * FROM products WHERE id = ?").get(id) as ProductRow | undefined;
    return row ? this.toEntity(row) : null;
  }

  public findAll(): Product[] {
    const rows = this.db.prepare("SELECT * FROM products ORDER BY name ASC").all() as ProductRow[];
    return rows.map((r) => this.toEntity(r));
  }

  public create(name: string, price: number, stock: number, categoryId: number): Product {
    const now = new Date().toISOString();
    const info = this.db
      .prepare(
        "INSERT INTO products (name, price, stock, category_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .run(name, price, stock, categoryId, now, now);
    return this.findById(Number(info.lastInsertRowid)) as Product;
  }

  public update(product: Product): void {
    this.db
      .prepare("UPDATE products SET name = ?, price = ?, stock = ?, updated_at = ? WHERE id = ?")
      .run(product.name, product.price, product.stock, new Date().toISOString(), product.id);
  }

  public delete(id: number): boolean {
    const info = this.db.prepare("DELETE FROM products WHERE id = ?").run(id);
    return info.changes > 0;
  }
}
