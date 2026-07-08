import { BaseRepository } from "./BaseRepository";
import { Category } from "../models";

interface CategoryRow {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export class CategoryRepository extends BaseRepository<Category> {
  constructor() {
    super();
  }

  private toEntity(row: CategoryRow): Category {
    return new Category(row.id, row.name, new Date(row.created_at), new Date(row.updated_at));
  }

  public findById(id: number): Category | null {
    const row = this.db.prepare("SELECT * FROM categories WHERE id = ?").get(id) as CategoryRow | undefined;
    return row ? this.toEntity(row) : null;
  }

  public findAll(): Category[] {
    const rows = this.db.prepare("SELECT * FROM categories ORDER BY name ASC").all() as CategoryRow[];
    return rows.map((r) => this.toEntity(r));
  }

  public create(name: string): Category {
    const now = new Date().toISOString();
    const info = this.db
      .prepare("INSERT INTO categories (name, created_at, updated_at) VALUES (?, ?, ?)")
      .run(name, now, now);
    return this.findById(Number(info.lastInsertRowid)) as Category;
  }

  public delete(id: number): boolean {
    const info = this.db.prepare("DELETE FROM categories WHERE id = ?").run(id);
    return info.changes > 0;
  }
}
