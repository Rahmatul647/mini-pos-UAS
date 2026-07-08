# Mini POS System — Modul Membership & Loyalty

Proyek Akhir Capstone Extension — Pemrograman Berorientasi Objek
**Topik A: Membership & Loyalty (Program Pelanggan)**

Aplikasi kasir (POS) desktop untuk toko/minimarket, dibangun dengan
TypeScript (`strict: true`), Electron, Express (REST API), dan SQLite
(better-sqlite3). Dilengkapi modul member: tier (Regular/Gold/VIP), poin,
diskon otomatis, dan redeem poin saat checkout.

## Fitur Utama

- **Kasir / POS**: pilih produk per kategori, keranjang belanja bergaya
  struk, checkout dengan metode CASH/CARD/QRIS.
- **Member & Loyalty**: daftar member baru, cari member (nama/no HP),
  diskon otomatis sesuai tier, redeem poin, auto-upgrade tier, riwayat
  belanja per member.
- **Laporan Top Customers**: 10 pelanggan dengan belanja terbanyak.

## Arsitektur

```
View (Electron renderer, HTML/JS)
   ↓  fetch (REST API)
Controller (Express)
   ↓
Service (business logic, dependency injection)
   ↓
Repository (SQLite, prepared statements)
   ↓
SQLite Database (better-sqlite3)
```

Struktur folder:

```
src/
  errors/        AppError hierarchy (ValidationError, NotFoundError, dst)
  models/        Domain models (Product, Customer, MembershipTier, DiscountStrategy, dst)
  repositories/  Repository Pattern (BaseRepository<T> + implementasi SQLite)
  services/      Business logic + Dependency Injection
  db/            Koneksi & migrasi SQLite
  api/           Express app, routes, controllers (REST API)
  main.ts        Entry point Electron (desktop app)
renderer/        GUI (HTML/CSS/JS) - dijalankan di dalam window Electron
docs/            Class diagram, ERD, dokumen keputusan desain (Mermaid)
```

## Prasyarat

- Node.js 18+ (disarankan 20/22)
- npm

## Cara Install & Menjalankan

```bash
# 1. Install dependencies
npm install

# 2. Jalankan sebagai aplikasi desktop (Electron)
npm start
```

Perintah `npm start` akan meng-compile TypeScript (`tsc`) lalu membuka
jendela aplikasi desktop. Database SQLite otomatis dibuat di
`data/minipos.db` beserta data contoh (seed) saat pertama kali dijalankan:

- Kategori: Makanan, Minuman, Kebutuhan Rumah Tangga (+ beberapa produk contoh)
- User: `admin` / `admin123` (role ADMIN), `kasir` / `kasir123` (role CASHIER)
- Member contoh: Budi Santoso (REGULAR, 0 poin), Siti Aminah (GOLD, 1200 poin)

### Menjalankan hanya server REST API (tanpa Electron, untuk testing API)

```bash
npm run server
# server berjalan di http://localhost:4000
```

### Mode development (auto-recompile saat file berubah)

```bash
npm run watch
```

## Menjalankan Ulang dari Nol (reset data)

Hapus folder `data/` untuk mereset database ke kondisi seed awal:

```bash
rm -rf data
npm start
```

## Alur Penggunaan Singkat

1. Login sebagai `admin` atau `kasir`.
2. Di halaman **Kasir**: klik produk untuk menambah ke keranjang. Cari
   member lewat kolom "Cari member" (nama/no HP) untuk mengaktifkan
   diskon tier & opsi redeem poin. Klik **Bayar/Checkout**.
3. Di halaman **Member**: tambah member baru, cari member, klik baris
   member untuk melihat riwayat belanjanya.
4. Di halaman **Laporan**: lihat 10 pelanggan dengan belanja terbanyak.

## Dokumentasi Tambahan

- [`docs/class-diagram.md`](docs/class-diagram.md) — Class diagram (Mermaid)
- [`docs/erd.md`](docs/erd.md) — Entity Relationship Diagram (Mermaid)
- [`docs/design-decision.md`](docs/design-decision.md) — Dokumen Keputusan Desain

## Ringkasan Penerapan Konsep OOP (LO1-LO6)

| Konsep | Lokasi di Kode |
|---|---|
| Encapsulation | `Customer`, `Product` — private field + getter + validasi di setter |
| Inheritance (baru) | `MembershipTier` → `RegularTier`, `GoldTier`, `VIPTier` |
| Inheritance (existing) | `User` → `Admin`, `Cashier` |
| Polymorphism / Strategy Pattern (baru) | `DiscountStrategy` → `RegularDiscount`, `GoldDiscount`, `VIPDiscount` |
| Strategy Pattern (existing) | `PaymentStrategy` → `CashPayment`, `CardPayment`, `QrisPayment` |
| Abstraction | `BaseRepository<T>`, `BaseModel` |
| Repository Pattern (baru) | `CustomerRepository` (prepared statements, SQLite) |
| Service + Dependency Injection (baru) | `LoyaltyService(customerRepository)` |
| Komposisi antar Service | `TransactionService` menerima `LoyaltyService` lewat constructor |
| Custom Error Handling | `AppError` → `ValidationError`, `NotFoundError`, `ConflictError`, `InsufficientBalanceError` |
| REST API + View + Controller baru | `/api/customers`, `/api/loyalty/preview`, `customers.html`, `CustomerController` |

## Catatan Teknis

- `tsconfig.json` menggunakan `strict: true` penuh (termasuk
  `noUnusedLocals`, `noUnusedParameters`) — semua file compile tanpa error
  dan tanpa `any` implisit.
- Database migration bersifat idempotent (`CREATE TABLE IF NOT EXISTS`)
  dan kolom loyalty (`customer_id`, dst) di tabel `transactions` bersifat
  nullable, sehingga transaksi tanpa member tetap berjalan normal.
- Insert transaksi + item dilakukan dalam satu SQLite transaction
  (`db.transaction()`) agar atomik.
