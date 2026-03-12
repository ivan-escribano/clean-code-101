# Exercise 4: Error Handling

**Format:** Write from scratch with constraints  
**Time:** ~30 minutes  
**Skill:** Never return null, errors with context, clean error flow

---

## What You Will Build

A `TransferService` for a banking app that transfers money between accounts.

**The challenge:** Many things can go wrong. You must handle ALL errors cleanly.

---

## The Rules (MUST follow)

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  1. NEVER return null                                       │
│                                                             │
│  2. NEVER swallow errors (no empty catch blocks)            │
│                                                             │
│  3. Errors MUST have context                                │
│     ✗ Bad:  "Transfer failed"                               │
│     ✓ Good: "Insufficient funds in acc-123:                 │
│              balance is 200 USD, attempted 500 USD"         │
│                                                             │
│  4. Use TYPED errors (custom error classes)                 │
│     ✗ Bad:  throw new Error("something failed")             │
│     ✓ Good: throw new InsufficientFundsError(id, balance)   │
│                                                             │
│  5. ONE try-catch at the top level only                     │
│                                                             │
│  6. Return Result type to caller (never throw)              │
│     → { success: true, transfer }                           │
│     → { success: false, error: { code, message } }          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Starting Code

```typescript
// ============ TYPES ============

interface Account {
  id: string;
  userId: string;
  balance: number;
  currency: "USD" | "EUR" | "GBP";
  status: "active" | "frozen" | "closed";
  dailyTransferLimit: number;
  transferredToday: number;
}

interface Transfer {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  currency: "USD" | "EUR" | "GBP";
  status: "pending" | "completed" | "failed";
  createdAt: string;
  completedAt?: string;
  failureReason?: string;
}

// ============ DATABASE (MOCK) ============

const db = {
  accounts: new Map<string, Account>(),
  transfers: new Map<string, Transfer>(),
};

db.accounts.set("acc-1", {
  id: "acc-1",
  userId: "user-1",
  balance: 1000,
  currency: "USD",
  status: "active",
  dailyTransferLimit: 5000,
  transferredToday: 0,
});

db.accounts.set("acc-2", {
  id: "acc-2",
  userId: "user-2",
  balance: 500,
  currency: "USD",
  status: "active",
  dailyTransferLimit: 5000,
  transferredToday: 0,
});

db.accounts.set("acc-3", {
  id: "acc-3",
  userId: "user-3",
  balance: 2000,
  currency: "EUR",
  status: "frozen",
  dailyTransferLimit: 5000,
  transferredToday: 0,
});
```

---

## Task A: Create Error Classes

**What to do:**  
Create a custom error class for each type of failure.

**The 9 errors you need:**

| Error Class | When it happens | Context needed |
|-------------|-----------------|----------------|
| `InvalidAmountError` | amount ≤ 0 | amount |
| `SameAccountError` | fromId === toId | accountId |
| `AccountNotFoundError` | Account doesn't exist | accountId, role (origin/destination) |
| `AccountNotActiveError` | Account is frozen/closed | accountId, status, role |
| `CurrencyMismatchError` | Different currencies | fromId, toId, fromCurrency, toCurrency |
| `InsufficientFundsError` | balance < amount | accountId, balance, amount, currency |
| `DailyLimitExceededError` | Would exceed daily limit | accountId, limit, used, amount, currency |
| `TransferPersistError` | Database save fails | fromId, toId, amount |

**Structure to follow:**

```typescript
class TransferError extends Error {
  readonly code: string = "TRANSFER_ERROR";
  
  constructor(message: string) {
    super(message);
  }
}

class InvalidAmountError extends TransferError {
  readonly code = "INVALID_AMOUNT";

  constructor(amount: number) {
    super(`Amount must be positive, received: ${amount}`);
  }
}

// ... create the rest following this pattern
```

---

## Task B: Create Result Type

**What to do:**  
Define a type that represents either success or failure.

**Structure:**

```typescript
interface TransferSuccess {
  success: true;
  transfer: Transfer;
}

interface TransferFailure {
  success: false;
  error: {
    code: string;    // e.g., "INSUFFICIENT_FUNDS"
    message: string; // e.g., "Balance is 200 USD, attempted 500 USD"
  };
}

type TransferResult = TransferSuccess | TransferFailure;
```

---

## Task C: Implement executeTransfer

**What to do:**  
Create a function that validates, executes, and returns a Result.

**The signature:**

```typescript
function executeTransfer(
  fromAccountId: string,
  toAccountId: string,
  amount: number
): TransferResult
```

**The structure:**

```typescript
function executeTransfer(...): TransferResult {
  try {
    // 1. Validate amount > 0
    // 2. Validate fromAccountId !== toAccountId
    // 3. Get origin account (throw if not found)
    // 4. Get destination account (throw if not found)
    // 5. Validate origin account is active
    // 6. Validate destination account is active
    // 7. Validate same currency
    // 8. Validate sufficient funds
    // 9. Validate daily limit not exceeded
    // 10. Execute: subtract from origin, add to destination
    // 11. Create Transfer object
    // 12. Return { success: true, transfer }
    
  } catch (error) {
    // Convert error to Result
    if (error instanceof TransferError) {
      return {
        success: false,
        error: { code: error.code, message: error.message }
      };
    }
    
    return {
      success: false,
      error: { code: "UNEXPECTED", message: String(error) }
    };
  }
}
```

**Example validation:**

```typescript
// Inside the try block:

if (amount <= 0) {
  throw new InvalidAmountError(amount);
}

if (fromAccountId === toAccountId) {
  throw new SameAccountError(fromAccountId);
}

const fromAccount = db.accounts.get(fromAccountId);
if (!fromAccount) {
  throw new AccountNotFoundError(fromAccountId, "origin");
}

// ... continue with other validations
```

---

## Task D: Test All Cases

**What to do:**  
Call `executeTransfer` with different inputs to trigger each error.

```typescript
// Test 1: Success
console.log(executeTransfer("acc-1", "acc-2", 100));

// Test 2: Invalid amount
console.log(executeTransfer("acc-1", "acc-2", -50));

// Test 3: Same account
console.log(executeTransfer("acc-1", "acc-1", 100));

// Test 4: Origin not found
console.log(executeTransfer("invalid", "acc-2", 100));

// Test 5: Destination not found
console.log(executeTransfer("acc-1", "invalid", 100));

// Test 6: Origin frozen (acc-3 is frozen)
console.log(executeTransfer("acc-3", "acc-2", 100));

// Test 7: Currency mismatch (acc-3 is EUR, acc-2 is USD)
// First make acc-3 active, then test
db.accounts.get("acc-3")!.status = "active";
console.log(executeTransfer("acc-3", "acc-2", 100));

// Test 8: Insufficient funds (acc-2 has 500)
console.log(executeTransfer("acc-2", "acc-1", 1000));

// Test 9: Daily limit exceeded
db.accounts.get("acc-1")!.transferredToday = 4900;
console.log(executeTransfer("acc-1", "acc-2", 200));
```

---

## Checklist

Before checking solution, verify:

- [ ] All 9 error classes created with context
- [ ] Each error has a unique `code`
- [ ] Result type has `success: true` and `success: false` variants
- [ ] Only ONE try-catch in `executeTransfer`
- [ ] No `return null` anywhere
- [ ] No empty `catch {}` blocks
- [ ] Balances are updated on success
- [ ] All 9 test cases work

---

## Summary

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  TASK A: Create 9 error classes                             │
│          → Each extends TransferError                       │
│          → Each has code + contextual message               │
│                                                             │
│  TASK B: Create TransferResult type                         │
│          → Success: { success: true, transfer }             │
│          → Failure: { success: false, error }               │
│                                                             │
│  TASK C: Implement executeTransfer                          │
│          → Validate (throw if invalid)                      │
│          → Execute (update balances)                        │
│          → Return Result (never throw to caller)            │
│                                                             │
│  TASK D: Test all 9 error cases                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```
