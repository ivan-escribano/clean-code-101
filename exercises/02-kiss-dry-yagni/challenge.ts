// ============================================================
// EXERCISE 2: KISS, DRY, YAGNI - CHALLENGE
// ============================================================
// For each snippet, answer:
//   1. Which principle is violated? (KISS / DRY / YAGNI / None)
//   2. Why? (1-2 sentences max)
//   3. How would you fix it? (1 sentence)
//
// Write your answers as comments below each snippet.
// ============================================================

// ============ SNIPPET A ============

type UserType = "admin" | "user";

function canAccessDashboard(userType: UserType): boolean {
  if (userType === "admin") {
    return true;
  } else {
    return false;
  }
}

// Principle violated:
// Why:
// Fix:

// ============ SNIPPET B ============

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

// Principle violated:
// Why:
// Fix:

// ============ SNIPPET C ============

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validateRegistration(data: {
  email: string;
  password: string;
  name: string;
}) {
  if (!validateEmail(data.email)) throw new Error("Invalid email");
  if (data.password.length < 8) throw new Error("Password too short");
  if (data.name.length === 0) throw new Error("Name required");
}

function validateLogin(data: { email: string; password: string }) {
  if (!validateEmail(data.email)) throw new Error("Invalid email");
  if (data.password.length < 8) throw new Error("Password too short");
}

// Principle violated:
// Why:
// Fix:

// ============ SNIPPET D ============

type UserRole = "admin" | "editor" | "viewer";

class PermissionManagerFactory {
  static create(role: UserRole) {
    const managers: Record<UserRole, any> = {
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

// Principle violated:
// Why:
// Fix:

// ============ SNIPPET E ============

const TAX_RATE = 0.21;

function calculateOrderTotal(
  items: { price: number; quantity: number }[]
): number {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  return subtotal * (1 + TAX_RATE);
}

function calculateInvoiceTotal(lines: { amount: number }[]): number {
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  return subtotal * (1 + TAX_RATE);
}

// Principle violated:
// Why:
// Fix:

// ============ SNIPPET F ============

// Context: This is an internal tool used by 5 people.
// The "database" is an in-memory Map with 50 users.

interface User {
  id: string;
  name: string;
}

class UserService {
  private users: Map<string, User> = new Map();
  private cache: Map<string, User> = new Map();
  // private analytics: AnalyticsService;
  // private logger: Logger;
  // private metrics: MetricsCollector;
  // private circuitBreaker: CircuitBreaker;
  // private retryPolicy: RetryPolicy;
  // private rateLimiter: RateLimiter;

  async getUser(id: string): Promise<User | null> {
    // if (this.rateLimiter.isLimited(id)) {
    //   this.metrics.increment("rate_limited");
    //   return null;
    // }

    if (this.cache.has(id)) {
      // this.analytics.track("cache_hit", { userId: id });
      // this.logger.debug(`Cache hit for user ${id}`);
      return this.cache.get(id)!;
    }

    // Imagine circuit breaker + retry wrapping this:
    const user = this.users.get(id) ?? null;
    if (user) {
      this.cache.set(id, user);
      // this.metrics.increment("user_fetched");
      // this.analytics.track("user_loaded", { userId: id });
    }
    return user;
  }
}

// Principle violated:
// Why:
// Fix:

export {};
