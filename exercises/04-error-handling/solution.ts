// ============================================================
// EXERCISE 4: ERROR HANDLING - COMPLETE SOLUTION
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

// ============ RESULT TYPE ============

interface TransferSuccess {
  success: true;
  transfer: Transfer;
}

interface TransferFailure {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

type TransferResult = TransferSuccess | TransferFailure;

// ============ ENUMS ============

enum AccountRoleType {
  ORIGIN = "origin",
  DESTINATION = "destination",
}

// ============ BASE ERROR ============

class TransferError extends Error {
  readonly code: string = "TRANSFER_ERROR";

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

// ============ SPECIFIC ERRORS ============

// 1. Invalid Amount (negative or zero)
class InvalidAmountError extends TransferError {
  readonly code = "INVALID_AMOUNT";

  constructor(amount: number) {
    super(`Amount must be positive, received: ${amount}`);
  }
}

// 2. Same Account
class SameAccountError extends TransferError {
  readonly code = "SAME_ACCOUNT";

  constructor(accountId: string) {
    super(`Cannot transfer to the same account: "${accountId}"`);
  }
}

// 3 & 4. Account Not Found (origin or destination)
class AccountNotFoundError extends TransferError {
  readonly code = "ACCOUNT_NOT_FOUND";

  constructor(accountId: string, role: AccountRoleType) {
    const label = role === AccountRoleType.ORIGIN ? "Origin" : "Destination";
    super(`${label} account not found: "${accountId}"`);
  }
}

// 5 & 6. Account Not Active (frozen or closed)
class AccountNotActiveError extends TransferError {
  readonly code = "ACCOUNT_NOT_ACTIVE";

  constructor(
    accountId: string,
    status: Account["status"],
    role: AccountRoleType
  ) {
    const label = role === AccountRoleType.ORIGIN ? "Origin" : "Destination";
    super(`${label} account "${accountId}" is ${status}, must be active`);
  }
}

// 7. Currency Mismatch
class CurrencyMismatchError extends TransferError {
  readonly code = "CURRENCY_MISMATCH";

  constructor(
    fromAccountId: string,
    toAccountId: string,
    fromCurrency: string,
    toCurrency: string
  ) {
    super(
      `Currency mismatch: account "${fromAccountId}" uses ${fromCurrency}, ` +
        `account "${toAccountId}" uses ${toCurrency}`
    );
  }
}

// 8. Insufficient Funds
class InsufficientFundsError extends TransferError {
  readonly code = "INSUFFICIENT_FUNDS";

  constructor(
    accountId: string,
    balance: number,
    amount: number,
    currency: string
  ) {
    super(
      `Insufficient funds in "${accountId}": ` +
        `balance is ${balance} ${currency}, attempted ${amount} ${currency}`
    );
  }
}

// 9. Daily Limit Exceeded
class DailyLimitExceededError extends TransferError {
  readonly code = "DAILY_LIMIT_EXCEEDED";

  constructor(
    accountId: string,
    limit: number,
    alreadyTransferred: number,
    attemptedAmount: number,
    currency: string
  ) {
    super(
      `Daily limit exceeded for "${accountId}": ` +
        `limit is ${limit} ${currency}, already transferred ${alreadyTransferred} ${currency}, ` +
        `attempted ${attemptedAmount} ${currency}`
    );
  }
}

// 10. Transfer Persist Error (DB fails)
class TransferPersistError extends TransferError {
  readonly code = "PERSIST_FAILED";

  constructor(fromAccountId: string, toAccountId: string, amount: number) {
    super(
      `Failed to save transfer of ${amount} from "${fromAccountId}" to "${toAccountId}"`
    );
  }
}

// ============ DATABASE (MOCK) ============

const db = {
  accounts: new Map<string, Account>(),
  transfers: new Map<string, Transfer>(),
};

// Add test accounts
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

// ============ REPOSITORIES ============

class AccountRepository {
  findById(id: string): Account | undefined {
    return db.accounts.get(id);
  }

  update(account: Account): void {
    db.accounts.set(account.id, account);
  }
}

class TransferRepository {
  save(transfer: Transfer): void {
    // Simulate random failure (10% chance)
    if (Math.random() < 0.1) {
      throw new Error("Database connection failed");
    }
    db.transfers.set(transfer.id, transfer);
  }
}

// ============ TRANSFER SERVICE ============

class TransferService {
  constructor(
    private accountRepository: AccountRepository,
    private transferRepository: TransferRepository
  ) {}

  executeTransfer(
    fromAccountId: string,
    toAccountId: string,
    amount: number
  ): TransferResult {
    try {
      // 1. Validate amount
      if (amount <= 0) {
        throw new InvalidAmountError(amount);
      }

      // 2. Validate different accounts
      if (fromAccountId === toAccountId) {
        throw new SameAccountError(fromAccountId);
      }

      // 3. Get origin account
      const fromAccount = this.accountRepository.findById(fromAccountId);
      if (!fromAccount) {
        throw new AccountNotFoundError(fromAccountId, AccountRoleType.ORIGIN);
      }

      // 4. Get destination account
      const toAccount = this.accountRepository.findById(toAccountId);
      if (!toAccount) {
        throw new AccountNotFoundError(
          toAccountId,
          AccountRoleType.DESTINATION
        );
      }

      // 5. Validate origin account is active
      if (fromAccount.status !== "active") {
        throw new AccountNotActiveError(
          fromAccountId,
          fromAccount.status,
          AccountRoleType.ORIGIN
        );
      }

      // 6. Validate destination account is active
      if (toAccount.status !== "active") {
        throw new AccountNotActiveError(
          toAccountId,
          toAccount.status,
          AccountRoleType.DESTINATION
        );
      }

      // 7. Validate same currency
      if (fromAccount.currency !== toAccount.currency) {
        throw new CurrencyMismatchError(
          fromAccountId,
          toAccountId,
          fromAccount.currency,
          toAccount.currency
        );
      }

      // 8. Validate sufficient funds
      if (fromAccount.balance < amount) {
        throw new InsufficientFundsError(
          fromAccountId,
          fromAccount.balance,
          amount,
          fromAccount.currency
        );
      }

      // 9. Validate daily limit
      if (fromAccount.transferredToday + amount > fromAccount.dailyTransferLimit) {
        throw new DailyLimitExceededError(
          fromAccountId,
          fromAccount.dailyTransferLimit,
          fromAccount.transferredToday,
          amount,
          fromAccount.currency
        );
      }

      // 10. Execute transfer
      fromAccount.balance -= amount;
      fromAccount.transferredToday += amount;
      toAccount.balance += amount;

      const transfer: Transfer = {
        id: `txn-${Date.now()}`,
        fromAccountId,
        toAccountId,
        amount,
        currency: fromAccount.currency,
        status: "completed",
        createdAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      };

      // 11. Persist (can throw)
      try {
        this.transferRepository.save(transfer);
        this.accountRepository.update(fromAccount);
        this.accountRepository.update(toAccount);
      } catch {
        // Rollback
        fromAccount.balance += amount;
        fromAccount.transferredToday -= amount;
        toAccount.balance -= amount;

        throw new TransferPersistError(fromAccountId, toAccountId, amount);
      }

      // 12. Return success
      return { success: true, transfer };

    } catch (error) {
      // Single catch at the top level
      if (error instanceof TransferError) {
        return {
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        };
      }

      // Unexpected error: wrap it with context
      return {
        success: false,
        error: {
          code: "UNEXPECTED_ERROR",
          message: `Unexpected error during transfer from "${fromAccountId}" to "${toAccountId}": ${error}`,
        },
      };
    }
  }
}

// ============ TESTS ============

const accountRepository = new AccountRepository();
const transferRepository = new TransferRepository();
const transferService = new TransferService(
  accountRepository,
  transferRepository
);

// Reset accounts for testing
function resetAccounts(): void {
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
}

console.log("=== Test 1: Successful transfer ===");
resetAccounts();
console.log(transferService.executeTransfer("acc-1", "acc-2", 100));
console.log();

console.log("=== Test 2: Invalid amount (negative) ===");
resetAccounts();
console.log(transferService.executeTransfer("acc-1", "acc-2", -50));
console.log();

console.log("=== Test 3: Invalid amount (zero) ===");
resetAccounts();
console.log(transferService.executeTransfer("acc-1", "acc-2", 0));
console.log();

console.log("=== Test 4: Same account ===");
resetAccounts();
console.log(transferService.executeTransfer("acc-1", "acc-1", 100));
console.log();

console.log("=== Test 5: Origin account not found ===");
resetAccounts();
console.log(transferService.executeTransfer("invalid-id", "acc-2", 100));
console.log();

console.log("=== Test 6: Destination account not found ===");
resetAccounts();
console.log(transferService.executeTransfer("acc-1", "invalid-id", 100));
console.log();

console.log("=== Test 7: Origin account frozen ===");
resetAccounts();
console.log(transferService.executeTransfer("acc-3", "acc-2", 100));
console.log();

console.log("=== Test 8: Currency mismatch ===");
resetAccounts();
db.accounts.get("acc-3")!.status = "active"; // Make acc-3 active for this test
console.log(transferService.executeTransfer("acc-1", "acc-3", 100));
console.log();

console.log("=== Test 9: Insufficient funds ===");
resetAccounts();
console.log(transferService.executeTransfer("acc-2", "acc-1", 1000));
console.log();

console.log("=== Test 10: Daily limit exceeded ===");
resetAccounts();
db.accounts.get("acc-1")!.transferredToday = 4900;
console.log(transferService.executeTransfer("acc-1", "acc-2", 200));
console.log();

// ============ KEY PRINCIPLES ============
/*
┌─────────────────────────────────────────────────────────────┐
│                    KEY PRINCIPLES                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. TYPED ERRORS                                            │
│     → Each error has a code + descriptive message           │
│     → Easy to handle differently in the caller              │
│                                                             │
│  2. CONTEXT IN EVERY ERROR                                  │
│     → Not "insufficient funds"                              │
│     → But "balance is 200 USD, attempted 500 USD"           │
│                                                             │
│  3. SINGLE TRY-CATCH                                        │
│     → Validation throws                                     │
│     → executeTransfer catches once at the top               │
│                                                             │
│  4. RESULT TYPE                                             │
│     → Caller gets { success, transfer } or { success, error}│
│     → No try-catch needed in the caller                     │
│                                                             │
│  5. NEVER NULL                                              │
│     → findById returns undefined, we throw if not found     │
│     → No null checks cascading through the code             │
│                                                             │
│  6. ROLLBACK ON FAILURE                                     │
│     → If persist fails, undo the balance changes            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
*/

export { TransferService, transferService };
