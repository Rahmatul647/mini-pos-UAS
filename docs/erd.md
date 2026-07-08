# ERD — Mini POS + Modul Membership & Loyalty

```mermaid
erDiagram
    CATEGORIES ||--o{ PRODUCTS : memiliki
    USERS ||--o{ TRANSACTIONS : mencatat
    CUSTOMERS ||--o{ TRANSACTIONS : melakukan
    TRANSACTIONS ||--o{ TRANSACTION_ITEMS : berisi
    PRODUCTS ||--o{ TRANSACTION_ITEMS : dijual

    CATEGORIES {
        int id PK
        string name
        string created_at
        string updated_at
    }

    PRODUCTS {
        int id PK
        string name
        real price
        int stock
        int category_id FK
        string created_at
        string updated_at
    }

    USERS {
        int id PK
        string username
        string password_hash
        string role "ADMIN atau CASHIER"
        string created_at
        string updated_at
    }

    CUSTOMERS {
        int id PK
        string name
        string phone "UNIQUE"
        string email "nullable"
        string tier "REGULAR/GOLD/VIP"
        int points
        real total_spending
        string created_at
        string updated_at
    }

    TRANSACTIONS {
        int id PK
        int cashier_id FK
        string payment_method "CASH/CARD/QRIS"
        string status "SUCCESS/CANCELLED/PENDING"
        int customer_id FK "nullable - pelanggan umum"
        real discount_amount
        int points_redeemed
        int points_earned
        string created_at
        string updated_at
    }

    TRANSACTION_ITEMS {
        int id PK
        int transaction_id FK
        int product_id FK
        string product_name
        real price
        int quantity
    }
```

## Catatan Migrasi

Tabel `transactions` yang sudah ada di Mini POS dasar (Praktikum 01–10)
ditambah 4 kolom baru: `customer_id`, `discount_amount`, `points_redeemed`,
`points_earned`. Migrasi dibuat **idempotent** lewat `CREATE TABLE IF NOT
EXISTS` di `src/db/Database.ts`, dan `customer_id` bersifat **nullable**
supaya transaksi pelanggan umum (tanpa member) tetap bisa diproses tanpa
error, sesuai catatan di spesifikasi proyek.

Tabel baru: `customers`, dengan index pada kolom `phone` untuk mempercepat
pencarian member saat checkout (`CustomerRepository.findByPhone`).
