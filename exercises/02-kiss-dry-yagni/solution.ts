// ============================================================
// EXERCISE 2: KISS, DRY, YAGNI - COMPLETE SOLUTIONS
// ============================================================

// ============ SNIPPET A: KISS VIOLATION ============
// Problem: if/else wrapping a boolean comparison

// ❌ BAD
function canAccessDashboard_bad(userType: "admin" | "user"): boolean {
  if (userType === "admin") {
    return true;
  } else {
    return false;
  }
}

// ✅ GOOD
function canAccessDashboard(userType: "admin" | "user"): boolean {
  return userType === "admin";
}

// ============ SNIPPET B: YAGNI VIOLATION ============
// Problem: Built 4 payment processors, only using 1

// ❌ BAD - Building for "just in case"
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
// ... more unused processors

// ✅ GOOD - Only what's needed
function processPayment(amount: number): void {
  console.log(`Processing $${amount} with Stripe`);
}

// ============ SNIPPET C: NO VIOLATION ============
// This looks like DRY but it's NOT - different evolution paths

// ✅ This is CORRECT - Registration and Login will evolve differently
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
  // Will add: age validation, terms acceptance, phone, etc.
}

function validateLogin(data: { email: string; password: string }) {
  if (!validateEmail(data.email)) throw new Error("Invalid email");
  if (data.password.length < 8) throw new Error("Password too short");
  // Will stay simple
}

// ============ SNIPPET D: KISS VIOLATION ============
// Problem: Factory + 3 classes for simple data

// ❌ BAD - Over-engineering
type UserRole = "admin" | "editor" | "viewer";

class PermissionManagerFactory {
  static create(role: UserRole) {
    const managers = {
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

// ✅ GOOD - Simple object
const PERMISSIONS = {
  admin: { canEdit: true, canDelete: true, canView: true },
  editor: { canEdit: true, canDelete: false, canView: true },
  viewer: { canEdit: false, canDelete: false, canView: true },
} as const;

function getPermissions(role: UserRole) {
  return PERMISSIONS[role];
}

// ============ SNIPPET E: DRY VIOLATION ============
// Problem: Same tax calculation logic duplicated

const TAX_RATE = 0.21;

// ❌ BAD - Same business logic in two places
function calculateOrderTotal_bad(
  items: { price: number; quantity: number }[]
): number {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  return subtotal * (1 + TAX_RATE); // <- duplicated logic
}

function calculateInvoiceTotal_bad(lines: { amount: number }[]): number {
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  return subtotal * (1 + TAX_RATE); // <- duplicated logic
}

// ✅ GOOD - Extract shared business logic
function applyTax(subtotal: number): number {
  return subtotal * (1 + TAX_RATE);
}

function calculateOrderTotal(
  items: { price: number; quantity: number }[]
): number {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  return applyTax(subtotal);
}

function calculateInvoiceTotal(lines: { amount: number }[]): number {
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  return applyTax(subtotal);
}

// ============ SNIPPET F: KISS + YAGNI VIOLATION ============
// Problem: Massive over-engineering for 5 users and 50 records

// ❌ BAD - Enterprise architecture for a simple tool
interface User {
  id: string;
  name: string;
}

class UserService_bad {
  private users: Map<string, User> = new Map();
  private cache: Map<string, User> = new Map();
  // private analytics: AnalyticsService;
  // private logger: Logger;
  // private metrics: MetricsCollector;
  // private circuitBreaker: CircuitBreaker;
  // private retryPolicy: RetryPolicy;
  // private rateLimiter: RateLimiter;

  // ... 50 lines of unnecessary complexity
}

// ✅ GOOD - Just what's needed
class UserService {
  private users: Map<string, User> = new Map();

  getUser(id: string): User | null {
    return this.users.get(id) ?? null;
  }
}

// ============ SUMMARY ============
/*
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
*/

export {
  canAccessDashboard,
  processPayment,
  validateEmail,
  validateRegistration,
  validateLogin,
  getPermissions,
  applyTax,
  calculateOrderTotal,
  calculateInvoiceTotal,
  UserService,
};
