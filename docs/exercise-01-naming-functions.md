# Exercise 1: Naming & Functions

**Format:** Code Review  
**Time:** ~30 minutes  
**Skill:** Detect bad names, split functions, remove flags

---

## The Scenario

You just joined a new team. In your first PR review, you find this function in the codebase. The original developer says "it works fine in production."

Your job: Make it clean.

---

## The Code to Review

```typescript
function proc(u: any, items: any[], fl: boolean, tx: boolean): any {
  // check user
  if (!u || !u.em || u.st !== 1) {
    return { ok: false, msg: "bad user" };
  }
  
  // check items
  if (!items || items.length === 0) {
    return { ok: false, msg: "no items" };
  }
  
  let t = 0;
  for (let i = 0; i < items.length; i++) {
    if (items[i].p && items[i].q) {
      t += items[i].p * items[i].q;
    }
  }
  
  // apply discount
  let d = 0;
  if (u.type === "vip") {
    d = t * 0.2;
  } else if (u.type === "regular" && t > 100) {
    d = t * 0.1;
  }
  t = t - d;
  
  // tax
  if (tx) {
    t = t * 1.21;
  }
  
  // premium
  if (fl) {
    const exp = new Date(u.prem);
    const now = new Date();
    if (exp < now) {
      return { ok: false, msg: "premium expired" };
    }
    t = t * 0.95;
  }
  
  // save
  const ord = {
    odId: Math.random().toString(36).substr(2, 9),
    usrId: u.id,
    tot: t,
    dt: new Date().toISOString(),
    st: "pending"
  };
  
  db.orders.push(ord);
  
  // notify
  if (u.notif === true) {
    sendMail(u.em, "Order " + ord.odId + " created. Total: $" + t.toFixed(2));
  }
  
  return { ok: true, orderId: ord.odId, total: t };
}
```

---

## Your Tasks

### Task A: Identify Problems

List every Clean Code violation you find. Be specific.

Use this format:
```
Line X: [Problem] - [Which principle it violates]
```

**Hint:** There are at least 12 distinct problems.

```
YOUR ANSWER HERE:

1. 
2. 
3. 
4. 
5. 
6. 
7. 
8. 
9. 
10. 
11.
12.

```

---

### Task B: Rename Everything

Rewrite ONLY the function signature and variable names. Don't change structure yet.

The goal: Someone reading the code should understand it without comments.

```typescript
// YOUR ANSWER: Rewrite with proper names (keep the same structure)


```

---

### Task C: Split Into Functions

Refactor the entire code into small, focused functions.

**Constraints:**
- Each function does ONE thing
- No function longer than 10 lines
- No boolean parameters
- Main function reads like a story
- Proper TypeScript types (no `any`)

```typescript
// YOUR ANSWER: Full refactored code with types


```

---

## Checklist Before Submitting

- [ ] No single-letter variable names
- [ ] No abbreviations (except universally known ones)
- [ ] Each function name is a verb describing what it does
- [ ] No function has more than 3 parameters
- [ ] No boolean flags as parameters
- [ ] No `any` types
- [ ] Main function is readable without looking at helpers

---

## Solution

<details>
<summary>👉 Click to reveal AFTER completing the exercise</summary>

### Task A: Problems Found

```
1.  Function name `proc` — meaningless (violates: Reveal Intent)
2.  Parameter `u` — cryptic abbreviation (violates: Reveal Intent)
3.  Parameter `fl` — unclear boolean flag (violates: No Flags)
4.  Parameter `tx` — unclear boolean flag (violates: No Flags)
5.  All types are `any` — no type safety (violates: TypeScript best practices)
6.  `u.em`, `u.st`, `u.prem` — cryptic property names
7.  Variable `t` for total — single letter (violates: Reveal Intent)
8.  Variable `d` for discount — single letter (violates: Reveal Intent)
9.  `items[i].p` and `items[i].q` — cryptic properties
10. `ord.odId`, `ord.usrId`, `ord.tot`, `ord.dt`, `ord.st` — unnecessary abbreviations
11. Function does 6 things: validates, calculates, discounts, taxes, saves, notifies (violates: Single Responsibility)
12. Magic numbers: 0.2, 0.1, 100, 1.21, 0.95 (violates: No Magic Numbers)
13. Comments explain WHAT not WHY (violates: Comments explain Why)
14. Return type inconsistent: sometimes `msg`, sometimes `orderId`
```

---

### Task B: Renamed Version

```typescript
function processOrder(
  user: any, 
  cartItems: any[], 
  applyPremiumDiscount: boolean, 
  includeTax: boolean
): any {
  // check user
  if (!user || !user.email || user.status !== 1) {
    return { ok: false, message: "Invalid user" };
  }
  
  // check items
  if (!cartItems || cartItems.length === 0) {
    return { ok: false, message: "Cart is empty" };
  }
  
  let totalPrice = 0;
  for (let index = 0; index < cartItems.length; index++) {
    const item = cartItems[index];
    if (item.price && item.quantity) {
      totalPrice += item.price * item.quantity;
    }
  }
  
  // apply discount
  let discountAmount = 0;
  if (user.membershipType === "vip") {
    discountAmount = totalPrice * 0.2;
  } else if (user.membershipType === "regular" && totalPrice > 100) {
    discountAmount = totalPrice * 0.1;
  }
  totalPrice = totalPrice - discountAmount;
  
  // tax
  if (includeTax) {
    totalPrice = totalPrice * 1.21;
  }
  
  // premium
  if (applyPremiumDiscount) {
    const premiumExpiration = new Date(user.premiumExpiresAt);
    const currentDate = new Date();
    if (premiumExpiration < currentDate) {
      return { ok: false, message: "Premium membership expired" };
    }
    totalPrice = totalPrice * 0.95;
  }
  
  // save
  const order = {
    orderId: Math.random().toString(36).substr(2, 9),
    userId: user.id,
    total: totalPrice,
    createdAt: new Date().toISOString(),
    status: "pending"
  };
  
  db.orders.push(order);
  
  // notify
  if (user.notificationsEnabled === true) {
    sendMail(
      user.email, 
      "Order " + order.orderId + " created. Total: $" + totalPrice.toFixed(2)
    );
  }
  
  return { ok: true, orderId: order.orderId, total: totalPrice };
}
```

---

### Task C: Fully Refactored

```typescript
// ============ TYPES ============

interface User {
  id: string;
  email: string;
  status: number;
  membershipType: "vip" | "regular" | "basic";
  premiumExpiresAt: string | null;
  notificationsEnabled: boolean;
}

interface CartItem {
  productId: string;
  price: number;
  quantity: number;
}

interface Order {
  orderId: string;
  userId: string;
  total: number;
  createdAt: string;
  status: "pending" | "confirmed" | "shipped" | "delivered";
}

type OrderResult = 
  | { success: true; order: Order }
  | { success: false; error: string };

// ============ CONSTANTS ============

const TAX_RATE = 0.21;
const VIP_DISCOUNT_RATE = 0.20;
const REGULAR_DISCOUNT_RATE = 0.10;
const REGULAR_DISCOUNT_THRESHOLD = 100;
const PREMIUM_DISCOUNT_RATE = 0.05;
const ACTIVE_USER_STATUS = 1;

// ============ VALIDATION ============

function isUserActive(user: User): boolean {
  return Boolean(user.email) && user.status === ACTIVE_USER_STATUS;
}

function isCartEmpty(items: CartItem[]): boolean {
  return !items || items.length === 0;
}

function isPremiumExpired(user: User): boolean {
  if (!user.premiumExpiresAt) return true;
  const expiration = new Date(user.premiumExpiresAt);
  return expiration < new Date();
}

// ============ CALCULATIONS ============

function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);
}

function calculateMembershipDiscount(subtotal: number, membershipType: User["membershipType"]): number {
  if (membershipType === "vip") {
    return subtotal * VIP_DISCOUNT_RATE;
  }
  
  if (membershipType === "regular" && subtotal > REGULAR_DISCOUNT_THRESHOLD) {
    return subtotal * REGULAR_DISCOUNT_RATE;
  }
  
  return 0;
}

function addTax(amount: number): number {
  return amount * (1 + TAX_RATE);
}

function applyPremiumDiscount(amount: number): number {
  return amount * (1 - PREMIUM_DISCOUNT_RATE);
}

// ============ ORDER CREATION ============

function generateOrderId(): string {
  return Math.random().toString(36).substr(2, 9);
}

function buildOrder(userId: string, total: number): Order {
  return {
    orderId: generateOrderId(),
    userId,
    total,
    createdAt: new Date().toISOString(),
    status: "pending"
  };
}

function persistOrder(order: Order): void {
  db.orders.push(order);
}

// ============ NOTIFICATIONS ============

function sendOrderConfirmation(user: User, order: Order): void {
  if (!user.notificationsEnabled) return;
  
  const message = `Order ${order.orderId} created. Total: $${order.total.toFixed(2)}`;
  sendMail(user.email, message);
}

// ============ MAIN FUNCTIONS ============

function createStandardOrder(user: User, items: CartItem[]): OrderResult {
  if (!isUserActive(user)) {
    return { success: false, error: "User account is not active" };
  }
  
  if (isCartEmpty(items)) {
    return { success: false, error: "Cart is empty" };
  }
  
  const subtotal = calculateSubtotal(items);
  const discount = calculateMembershipDiscount(subtotal, user.membershipType);
  const total = subtotal - discount;
  
  const order = buildOrder(user.id, total);
  persistOrder(order);
  sendOrderConfirmation(user, order);
  
  return { success: true, order };
}

function createTaxableOrder(user: User, items: CartItem[]): OrderResult {
  if (!isUserActive(user)) {
    return { success: false, error: "User account is not active" };
  }
  
  if (isCartEmpty(items)) {
    return { success: false, error: "Cart is empty" };
  }
  
  const subtotal = calculateSubtotal(items);
  const discount = calculateMembershipDiscount(subtotal, user.membershipType);
  const totalWithTax = addTax(subtotal - discount);
  
  const order = buildOrder(user.id, totalWithTax);
  persistOrder(order);
  sendOrderConfirmation(user, order);
  
  return { success: true, order };
}

function createPremiumOrder(user: User, items: CartItem[]): OrderResult {
  if (!isUserActive(user)) {
    return { success: false, error: "User account is not active" };
  }
  
  if (isCartEmpty(items)) {
    return { success: false, error: "Cart is empty" };
  }
  
  if (isPremiumExpired(user)) {
    return { success: false, error: "Premium membership has expired" };
  }
  
  const subtotal = calculateSubtotal(items);
  const discount = calculateMembershipDiscount(subtotal, user.membershipType);
  const withPremium = applyPremiumDiscount(subtotal - discount);
  
  const order = buildOrder(user.id, withPremium);
  persistOrder(order);
  sendOrderConfirmation(user, order);
  
  return { success: true, order };
}
```

---

### Why This Is Better

```
┌──────────────────────────────────────────────────────────────┐
│  BEFORE                        AFTER                         │
├──────────────────────────────────────────────────────────────┤
│  1 function, 50 lines    →    15+ functions, 5-8 lines each │
│  `proc`, `u`, `t`, `d`   →    Full descriptive names         │
│  `any` everywhere        →    Strict interfaces              │
│  2 boolean flags         →    3 separate functions           │
│  Magic numbers           →    Named constants                │
│  Comments say WHAT       →    Code says WHAT, no comments    │
│  Impossible to test      →    Each function testable alone   │
└──────────────────────────────────────────────────────────────┘
```

</details>

---

## Bonus Challenge

If you finished early, consider:

1. How would you handle the case where the user wants BOTH tax AND premium discount?
2. Could you reduce duplication between the three order functions?
3. What would you change if `db.orders.push()` could fail?
