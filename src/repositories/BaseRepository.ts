import Database from "better-sqlite3";
import { DatabaseConnection } from "../db/Database";

/**
 * BaseRepository<T> - abstraksi generik untuk akses data (ABSTRACTION, LO-existing).
 * Semua repository konkret wajib mengimplementasikan operasi CRUD dasar
 * memakai prepared statements (mencegah SQL injection & lebih cepat).
 */
export abstract class BaseRepository<T> {
  protected readonly db: Database.Database;

  protected constructor() {
    this.db = DatabaseConnection.getInstance().connection;
  }

  public abstract findById(id: number): T | null;
  public abstract findAll(): T[];
  public abstract delete(id: number): boolean;
}
