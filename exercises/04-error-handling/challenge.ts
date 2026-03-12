// ============================================================
// EXERCISE 4: ERROR HANDLING - CHALLENGE
// ============================================================
// Build a TransferService for a banking app that transfers
// money between accounts.
//
// Tasks:
//   A) Create 9 error classes (see list below)
//   B) Create a TransferResult type (success | failure)
//   C) Implement executeTransfer with a single try-catch
//   D) Test all 9 error cases
//
// Rules:
//   - NEVER return null
//   - NEVER swallow errors (no empty catch blocks)
//   - Errors MUST have context (what failed, where, why)
//   - Use TYPED errors (custom error classes)
//   - ONE try-catch at the top level only
//   - Return Result type to caller (never throw to caller)
//
// Error classes needed:
//   1. InvalidAmountError      → amount ≤ 0
//   2. SameAccountError        → fromId === toId
//   3. AccountNotFoundError    → account doesn't exist
//   4. AccountNotActiveError   → account is frozen/closed
//   5. CurrencyMismatchError   → different currencies
//   6. InsufficientFundsError  → balance < amount
//   7. DailyLimitExceededError → would exceed daily limit
//   8. TransferPersistError    → database save fails
// ============================================================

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

// ============ YOUR CODE HERE ============

// Task A: Create error classes
// Task B: Create TransferResult type
// Task C: Implement executeTransfer
// Task D: Run these tests:

// console.log(executeTransfer("acc-1", "acc-2", 100));    // Success
// console.log(executeTransfer("acc-1", "acc-2", -50));    // Invalid amount
// console.log(executeTransfer("acc-1", "acc-1", 100));    // Same account
// console.log(executeTransfer("invalid", "acc-2", 100));  // Origin not found
// console.log(executeTransfer("acc-1", "invalid", 100));  // Destination not found
// console.log(executeTransfer("acc-3", "acc-2", 100));    // Origin frozen
// console.log(executeTransfer("acc-1", "acc-3", 100));    // Currency mismatch (make acc-3 active first)
// console.log(executeTransfer("acc-2", "acc-1", 1000));   // Insufficient funds
// console.log(executeTransfer("acc-1", "acc-2", 200));    // Daily limit (set transferredToday=4900 first)

export {};
