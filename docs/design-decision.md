# Dokumen Keputusan Desain
## Modul Membership & Loyalty — Mini POS System

**Nama:** _(isi nama & NIM di sini)_
**Topik:** A — Membership & Loyalty (Program Pelanggan)

---

## 1. Kenapa Strategy Pattern untuk diskon, bukan if-else?

Aturan diskon per tier (Regular 0%, Gold 5%, VIP 10%) adalah kandidat klasik
untuk **Strategy Pattern**. Alternatif yang saya pertimbangkan:

- **If-else / switch berdasarkan string tier** — paling cepat ditulis, tapi
  setiap kali ada tier baru (misal "Platinum"), saya harus menyisipkan
  cabang baru di *setiap* tempat yang menghitung diskon. Ini melanggar
  Open-Closed Principle.
- **Menaruh method `calculateDiscount()` langsung di kelas `Customer`** —
  lebih ringkas, tapi mencampur *data pelanggan* dengan *aturan bisnis
  diskon* dalam satu kelas, sehingga `Customer` jadi tahu terlalu banyak
  hal dan sulit di-test terpisah.
- **Strategy Pattern (dipilih)** — `DiscountStrategy` adalah interface
  dengan satu method `calculateDiscount(subtotal)`. `TransactionService.
  checkout()` memanggil strategi ini secara **polymorphic** — ia tidak
  pernah tahu apakah customer itu Gold atau VIP, ia cuma memanggil
  `strategy.calculateDiscount(subtotal)`. Menambah tier baru = menambah
  satu kelas baru + satu baris di `STRATEGY_MAP`, tanpa mengubah kode
  checkout sama sekali.

Saya sengaja **tidak** meniru bentuk `PaymentStrategy` yang sudah ada
(method `pay()`), karena domainnya beda: `PaymentStrategy` mengeksekusi
pembayaran, `DiscountStrategy` murni kalkulasi angka, tanpa efek samping.

## 2. Kenapa MembershipTier dipisah dari DiscountStrategy?

Ini keputusan desain yang mungkin ditanyakan: kenapa ada **dua** hierarki
(`MembershipTier` dan `DiscountStrategy`) untuk konsep yang terasa mirip?

Karena keduanya menjawab pertanyaan berbeda:
- `MembershipTier` menjawab **"siapa member ini"** — aturan kenaikan tier
  (ambang belanja) dan pengali poin. Ini murni data/aturan identitas.
- `DiscountStrategy` menjawab **"berapa potongan Rupiahnya saat checkout"**.

Memisahkan keduanya berarti perubahan pada rumus diskon (misal promo
"Gold diskon 7% bulan ini") tidak menyentuh logic penentuan tier sama
sekali, dan sebaliknya. Ini juga sekaligus membuktikan penerapan
**inheritance+polymorphism** (`MembershipTier`) DAN **Strategy Pattern**
(`DiscountStrategy`) sebagai dua konsep OOP yang berbeda dalam satu modul,
sesuai requirement "minimal 1 hierarki inheritance baru **atau** interface
baru" dan "minimal 1 Strategy/polymorphism baru" secara terpisah.

## 3. Di mana polymorphism benar-benar dipakai? (alur konkret)

Saat kasir checkout dengan member VIP:

1. `TransactionService.checkout()` memanggil
   `loyaltyService.getDiscountStrategyFor(customer)` → mengembalikan
   sebuah objek bertipe `DiscountStrategy` (secara runtime adalah
   `VIPDiscount`, tapi kode di `checkout()` hanya mengenalnya sebagai
   `DiscountStrategy`).
2. `checkout()` memanggil `strategy.calculateDiscount(subtotal)`.
   JavaScript engine memanggil implementasi `VIPDiscount.calculateDiscount`
   (10%) — bukan `GoldDiscount` atau `RegularDiscount` — murni berdasarkan
   objek konkret yang di-resolve saat runtime. Inilah **polymorphism**:
   satu baris kode (`strategy.calculateDiscount(subtotal)`) berperilaku
   beda tergantung objek apa yang diberikan.
3. Hal sama terjadi di `resolveTierForSpending()` yang mengembalikan
   `MembershipTier` konkret (Regular/Gold/VIP) untuk menentukan
   `pointMultiplier` yang dipakai `calculatePointsEarned()`.

## 4. Kalau ada tier/promo baru, berapa banyak kode yang berubah?

Menambah tier "Platinum" (misal ambang Rp 10 juta, diskon 15%, poin x3):

1. Tambah 1 kelas `PlatinumTier extends MembershipTier` di
   `MembershipTier.ts`, daftarkan di `TIER_REGISTRY`.
2. Tambah 1 kelas `PlatinumDiscount implements DiscountStrategy` di
   `DiscountStrategy.ts`, daftarkan di `STRATEGY_MAP`.
3. **Tidak ada** perubahan di `TransactionService`, `LoyaltyService`,
   Controller, Repository, atau View — semua kode itu sudah bekerja lewat
   interface/abstract class, bukan concrete class. Ini bukti nyata
   Open-Closed Principle bekerja.

## 5. Di mana business logic ditaruh, dan kenapa bukan di Repository/View?

Semua aturan bisnis (validasi redeem poin, perhitungan poin, auto-upgrade
tier, urutan potongan subtotal→diskon→redeem) ada di **`LoyaltyService`**
dan **`TransactionService`**, bukan di:

- **Repository** — repository (`CustomerRepository`, `TransactionRepository`)
  murni bertanggung jawab atas *persistence* (SQL, prepared statements).
  Kalau business logic ditaruh di sini, repository jadi sulit di-mock saat
  testing, dan aturan bisnis tersebar di banyak query berbeda.
- **Model (`Customer`)** — model menjaga **invariant**-nya sendiri
  (misal `redeemPoints()` menolak nilai negatif atau melebihi saldo), tapi
  ia tidak tahu **kapan** harus dipanggil atau bagaimana ia berhubungan
  dengan tier lain. Keputusan "kapan auto-upgrade" butuh membandingkan
  `totalSpending` dengan semua tier di `TIER_REGISTRY` — itu keputusan
  service, bukan tanggung jawab satu objek `Customer`.
- **View/Controller** — controller (`CustomerController`,
  `LoyaltyController`) hanya menerjemahkan HTTP request/response, tidak
  boleh berisi kalkulasi apa pun.

## 6. Penanganan Error

Semua error bisnis (poin tidak cukup, nomor HP duplikat, produk tidak
ditemukan) memakai hierarki `AppError` yang sudah ada
(`ValidationError`, `NotFoundError`, `ConflictError`, dan
`InsufficientBalanceError` yang saya tambahkan khusus untuk kasus saldo
poin). Middleware `errorHandler` di layer API menerjemahkan error ini ke
HTTP status code yang sesuai (400/404/409/422) dan pesan yang jelas untuk
ditampilkan di GUI, tanpa membocorkan stack trace ke pengguna akhir.

## 7. Menjaga transaksi lama tidak rusak

Fitur loyalty **opsional** — `customer_id` di tabel `transactions` nullable,
dan `TransactionService.checkout()` berjalan normal tanpa `customerId`
(pelanggan umum, tanpa diskon/poin). Semua fitur lama (checkout produk,
kurangi stok) tetap berjalan seperti sebelumnya; loyalty murni tambahan
di titik integrasi yang jelas.
