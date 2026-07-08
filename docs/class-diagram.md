# Class Diagram — Modul Membership & Loyalty

Diagram di bawah menunjukkan relasi kelas baru (Customer, MembershipTier,
DiscountStrategy, LoyaltyService, CustomerRepository) dengan kelas existing
Mini POS (BaseModel, Transaction, TransactionService).

```mermaid
classDiagram
    class BaseModel {
        <<abstract>>
        -number _id
        -Date _createdAt
        -Date _updatedAt
        +id number
        +createdAt Date
        +updatedAt Date
        #touch() void
        +toJSON()* Record
    }

    class Customer {
        -string _name
        -string _phone
        -string _email
        -TierName _tierName
        -number _points
        -number _totalSpending
        +name string
        +phone string
        +tierName TierName
        +points number
        +totalSpending number
        +earnPoints(amount) void
        +redeemPoints(amount) void
        +addSpending(amount) void
        +upgradeTier(newTier) void
    }
    BaseModel <|-- Customer

    class MembershipTier {
        <<abstract>>
        +tierName TierName*
        +spendingThreshold number*
        +pointMultiplier number*
        +qualifies(totalSpending) bool
        +describe() string
    }
    class RegularTier { +tierName = "REGULAR" }
    class GoldTier { +tierName = "GOLD" }
    class VIPTier { +tierName = "VIP" }
    MembershipTier <|-- RegularTier
    MembershipTier <|-- GoldTier
    MembershipTier <|-- VIPTier

    class DiscountStrategy {
        <<interface>>
        +tierName TierName
        +calculateDiscount(subtotal) number
    }
    class RegularDiscount
    class GoldDiscount
    class VIPDiscount
    DiscountStrategy <|.. RegularDiscount
    DiscountStrategy <|.. GoldDiscount
    DiscountStrategy <|.. VIPDiscount

    class CustomerRepository {
        +findById(id) Customer
        +findByPhone(phone) Customer
        +search(keyword) Customer[]
        +findTopCustomers(limit) Customer[]
        +create(name, phone, email) Customer
        +update(customer) void
    }
    BaseRepository~T~ <|-- CustomerRepository
    CustomerRepository ..> Customer : membaca/menulis

    class LoyaltyService {
        -CustomerRepository customerRepository
        +registerCustomer(name, phone, email) Customer
        +getDiscountStrategyFor(customer) DiscountStrategy
        +calculatePointsEarned(customer, amount) number
        +validateRedeem(customer, points, subtotal) void
        +applySuccessfulPurchase(id, amount, redeemed, earned) Customer
        +getTopCustomers(limit) object[]
    }
    LoyaltyService --> CustomerRepository : constructor injection
    LoyaltyService ..> DiscountStrategy : menggunakan (polymorphic)
    LoyaltyService ..> MembershipTier : resolveTierForSpending()

    class TransactionService {
        -ProductRepository productRepository
        -TransactionRepository transactionRepository
        -LoyaltyService loyaltyService
        +checkout(input) Transaction
    }
    TransactionService --> LoyaltyService : komposisi antar service
    TransactionService --> Transaction : membuat

    class Transaction {
        -TransactionItem[] _items
        -number _customerId
        -number _discountAmount
        -number _pointsRedeemed
        -number _pointsEarned
        +subtotal number
        +totalAmount number
    }
    BaseModel <|-- Transaction
    Transaction --> Customer : customerId (opsional)
```

## Penjelasan Relasi Kunci

1. **Inheritance + Polymorphism (LO3):** `MembershipTier` adalah abstract class
   yang diturunkan oleh `RegularTier`, `GoldTier`, `VIPTier`. Masing-masing
   punya `spendingThreshold` dan `pointMultiplier` berbeda — dipakai
   `LoyaltyService.calculatePointsEarned()` secara polymorphic tanpa if-else
   string.
2. **Strategy Pattern (LO3):** `DiscountStrategy` adalah interface baru,
   sengaja terpisah dari `PaymentStrategy` yang sudah ada. `TransactionService.
   checkout()` menerima strategi ini lewat `LoyaltyService.getDiscountStrategyFor()`
   tanpa tahu tier konkretnya.
3. **Komposisi antar Service (LO4):** `TransactionService` tidak menduplikasi
   logic loyalty — ia memanggil `LoyaltyService` yang di-constructor-inject,
   menjaga business logic loyalty tetap satu tempat (Single Responsibility).
4. **Repository Pattern (LO5):** `CustomerRepository` mengikuti kontrak
   `BaseRepository<T>` yang sama dengan repository existing (`ProductRepository`,
   `UserRepository`), menjaga konsistensi arsitektur.
