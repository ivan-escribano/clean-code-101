# Exercise 2: KISS, DRY, YAGNI

**Format:** Diagnosis + Justification  
**Time:** ~15 minutes  
**Skill:** Identify which principle is violated (or none)

---

## The Rules

For each code snippet, answer:

1. **Which principle is violated?** (KISS / DRY / YAGNI / None)
2. **Why?** (1-2 sentences max)
3. **How would you fix it?** (1 sentence)

---

## Quick Reference

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  KISS  →  Don't overcomplicate. Simplest solution wins.         │
│                                                                 │
│  DRY   →  Don't repeat BUSINESS LOGIC.                          │
│           (Similar code ≠ duplication)                          │
│                                                                 │
│  YAGNI →  Don't build what you don't need TODAY.                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Snippet A

```typescript
type UserType = "admin" | "user";

function canAccessDashboard(userType: UserType): boolean {
  if (userType === "admin") {
    return true;
  } else {
    return false;
  }
}
```

```
YOUR ANSWER:

Principle violated: 
Why: 
Fix: 

```

---

## Snippet B

```typescript
interface PaymentProcessor {
  process(amount: number): void;
}

class StripeProcessor implements PaymentProcessor {
  process(amount: number): void {
    console.log(`Processing $${amount} with Stripe`);
  }
}

class PayPalProcessor implements PaymentProcessor {
  process(amount: number): void {
    console.log(`Processing $${amount} with PayPal`);
  }
}

class CryptoProcessor implements PaymentProcessor {
  process(amount: number): void {
    console.log(`Processing $${amount} with Crypto`);
  }
}

class BankTransferProcessor implements PaymentProcessor {
  process(amount: number): void {
    console.log(`Processing $${amount} with Bank Transfer`);
  }
}

// Current usage in the entire codebase:
const processor = new StripeProcessor();
processor.process(100);
```

```
YOUR ANSWER:

Principle violated: 
Why: 
Fix: 

```

---

## Snippet C

```typescript
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validateRegistration(data: { email: string; password: string; name: string }) {
  if (!validateEmail(data.email)) throw new Error("Invalid email");
  if (data.password.length < 8) throw new Error("Password too short");
  if (data.name.length === 0) throw new Error("Name required");
}

function validateLogin(data: { email: string; password: string }) {
  if (!validateEmail(data.email)) throw new Error("Invalid email");
  if (data.password.length < 8) throw new Error("Password too short");
}
```

```
YOUR ANSWER:

Principle violated: 
Why: 
Fix: 

```

---

## Snippet D

```typescript
type UserRole = "admin" | "editor" | "viewer";

class PermissionManagerFactory {
  static create(role: UserRole): PermissionManager {
    const managers: Record<UserRole, PermissionManager> = {
      admin: new AdminPermissionManager(),
      editor: new EditorPermissionManager(),
      viewer: new ViewerPermissionManager(),
    };
    return managers[role];
  }
}

class AdminPermissionManager {
  canEdit = true;
  canDelete = true;
  canView = true;
}

class EditorPermissionManager {
  canEdit = true;
  canDelete = false;
  canView = true;
}

class ViewerPermissionManager {
  canEdit = false;
  canDelete = false;
  canView = true;
}

type PermissionManager = AdminPermissionManager | EditorPermissionManager | ViewerPermissionManager;
```

```
YOUR ANSWER:

Principle violated: 
Why: 
Fix: 

```

---

## Snippet E

```typescript
const TAX_RATE = 0.21;

function calculateOrderTotal(items: { price: number; quantity: number }[]): number {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return subtotal * (1 + TAX_RATE);
}

function calculateInvoiceTotal(lines: { amount: number }[]): number {
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  return subtotal * (1 + TAX_RATE);
}
```

```
YOUR ANSWER:

Principle violated: 
Why: 
Fix: 

```

---

## Snippet F

```typescript
class UserService {
  private users: Map<string, User> = new Map();
  private cache: Map<string, User> = new Map();
  private analytics: AnalyticsService;
  private logger: Logger;
  private metrics: MetricsCollector;
  private circuitBreaker: CircuitBreaker;
  private retryPolicy: RetryPolicy;
  private rateLimiter: RateLimiter;

  async getUser(id: string): Promise<User | null> {
    if (this.rateLimiter.isLimited(id)) {
      this.metrics.increment("rate_limited");
      return null;
    }

    if (this.cache.has(id)) {
      this.analytics.track("cache_hit", { userId: id });
      this.logger.debug(`Cache hit for user ${id}`);
      return this.cache.get(id)!;
    }

    return this.circuitBreaker.execute(async () => {
      return this.retryPolicy.execute(async () => {
        this.logger.info(`Fetching user ${id}`);
        const user = this.users.get(id) ?? null;
        if (user) {
          this.cache.set(id, user);
          this.metrics.increment("user_fetched");
          this.analytics.track("user_loaded", { userId: id });
        }
        return user;
      });
    });
  }
}

// Context: This is an internal tool used by 5 people. 
// The "database" is an in-memory Map with 50 users.
```

```
YOUR ANSWER:

Principle violated: 
Why: 
Fix: 

```

---

## Checklist Before Checking Solutions

- [ ] I identified the SPECIFIC principle, not just "bad code"
- [ ] My justification explains WHY it violates that principle
- [ ] My fix is concrete, not vague

---

## Solutions

<details>
<summary>👉 Click to reveal AFTER completing all snippets</summary>

### Snippet A — KISS ❌

```
Principle violated: KISS
Why: The comparison already returns a boolean. The if/else is unnecessary.
Fix: return userType === "admin";
```

```typescript
// Fixed
function canAccessDashboard(userType: UserType): boolean {
  return userType === "admin";
}
```

---

### Snippet B — YAGNI ❌

```
Principle violated: YAGNI
Why: 4 payment processors exist but only Stripe is used. 
     The others were built "just in case."
Fix: Delete unused processors. Add them when actually needed.
```

```typescript
// Fixed: Only what's used
function processPayment(amount: number): void {
  console.log(`Processing $${amount} with Stripe`);
}
```

---

### Snippet C — None ✅

```
Principle violated: NONE
Why: This looks like DRY violation but it's NOT.
     Registration and Login will evolve differently:
     - Registration will add: name validation, age, terms acceptance
     - Login will stay simple: email + password
     Forcing DRY here creates fragile coupling.
Fix: No fix needed. This is correct.
```

**Key insight:** Similar code that changes for DIFFERENT REASONS is not duplication.

---

### Snippet D — KISS ❌

```
Principle violated: KISS
Why: Factory + 3 classes for what could be a simple object lookup.
     Over-engineering for a simple permission check.
Fix: Use a plain object or Map.
```

```typescript
// Fixed
const PERMISSIONS = {
  admin:  { canEdit: true,  canDelete: true,  canView: true },
  editor: { canEdit: true,  canDelete: false, canView: true },
  viewer: { canEdit: false, canDelete: false, canView: true },
} as const;

function getPermissions(role: UserRole) {
  return PERMISSIONS[role];
}
```

---

### Snippet E — DRY ❌

```
Principle violated: DRY
Why: Tax calculation logic (subtotal * (1 + TAX_RATE)) is duplicated.
     Both functions apply tax the same way for the same business reason.
     If TAX_RATE changes, you must update both.
Fix: Extract applyTax(subtotal) function.
```

```typescript
// Fixed
function applyTax(subtotal: number): number {
  return subtotal * (1 + TAX_RATE);
}

function calculateOrderTotal(items: { price: number; quantity: number }[]): number {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return applyTax(subtotal);
}

function calculateInvoiceTotal(lines: { amount: number }[]): number {
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  return applyTax(subtotal);
}
```

---

### Snippet F — KISS + YAGNI ❌❌

```
Principle violated: KISS + YAGNI (both)
Why: Cache, circuit breaker, retry policy, rate limiter, analytics, 
     metrics, logging... for an internal tool with 5 users and 50 
     records in memory. Massive over-engineering.
Fix: Delete everything except the core logic.
```

```typescript
// Fixed
class UserService {
  private users: Map<string, User> = new Map();

  getUser(id: string): User | null {
    return this.users.get(id) ?? null;
  }
}
```

---

### Summary Table

```
┌───────────┬─────────────┬─────────────────────────────────────┐
│ Snippet   │ Violation   │ Key Lesson                          │
├───────────┼─────────────┼─────────────────────────────────────┤
│ A         │ KISS        │ Don't wrap booleans in if/else      │
│ B         │ YAGNI       │ Don't build unused abstractions     │
│ C         │ NONE        │ Similar ≠ Duplicate                 │
│ D         │ KISS        │ Don't use patterns for simple data  │
│ E         │ DRY         │ Same logic, same reason = extract   │
│ F         │ KISS+YAGNI  │ Match complexity to actual needs    │
└───────────┴─────────────┴─────────────────────────────────────┘
```

</details>

---

## Bonus Reflection

After completing this exercise, ask yourself:

1. Which violation do I commit most often in my own code?
2. Do I tend to over-engineer (KISS/YAGNI) or under-engineer?
3. How do I decide when similar code IS vs ISN'T duplication?
