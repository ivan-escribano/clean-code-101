# Exercise 5: Code Smells Quiz

**Format:** Quick identification quiz  
**Time:** ~15 minutes  
**Skill:** Detect smells fast, name them, suggest fix

---

## How It Works

For each snippet:

1. **Name the smell** (or "None" if clean)
2. **One sentence:** Why is it a problem?
3. **One sentence:** How to fix it?

---

## Quick Reference

```
┌─────────────────────────────────────────────────────────────┐
│                    CODE SMELL FAMILIES                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  BLOATERS (too big)                                         │
│  → Long Method: function > 20 lines                         │
│  → Long Parameter List: > 3 parameters                      │
│  → God Class: class does everything                         │
│                                                             │
│  COUPLERS (know too much about each other)                  │
│  → Feature Envy: method uses other class's data more        │
│  → Message Chain: a.b().c().d().e()                         │
│  → Inappropriate Intimacy: classes too intertwined          │
│                                                             │
│  DISPENSABLES (shouldn't exist)                             │
│  → Dead Code: unused code                                   │
│  → Duplicate Code: same logic repeated                      │
│  → Speculative Generality: "just in case" abstractions      │
│                                                             │
│  OTHERS                                                     │
│  → Primitive Obsession: using primitives instead of objects │
│  → Magic Numbers: hardcoded values without names            │
│  → Boolean Flag: function behavior changes with boolean     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Snippet 1

```typescript
function processUser(
  name: string,
  email: string,
  age: number,
  country: string,
  role: string,
  department: string,
  isActive: boolean,
  createdAt: Date
) {
  // ...
}
```

```
YOUR ANSWER:

Smell: 
Why: 
Fix: 

```

---

## Snippet 2

```typescript
class OrderService {
  calculateShipping(order: Order): number {
    const address = order.getCustomer().getAddress();
    const city = address.getCity();
    const zone = city.getZone();
    const rate = zone.getShippingRate();
    
    return order.getWeight() * rate;
  }
}
```

```
YOUR ANSWER:

Smell: 
Why: 
Fix: 

```

---

## Snippet 3

```typescript
class ReportGenerator {
  generate(data: SalesData): Report {
    // ... 150 lines of code that:
    // - validates data
    // - calculates totals
    // - calculates averages
    // - formats currency
    // - builds HTML header
    // - builds HTML body
    // - builds HTML footer
    // - adds CSS styles
    // - generates PDF
    // - sends email
    // - logs to analytics
  }
}
```

```
YOUR ANSWER:

Smell: 
Why: 
Fix: 

```

---

## Snippet 4

```typescript
class InvoiceCalculator {
  calculate(invoice: Invoice): number {
    const customer = invoice.customer;
    
    let discount = 0;
    if (customer.loyaltyYears > 5) {
      discount = customer.totalPurchases * 0.1;
    }
    if (customer.type === "vip") {
      discount += customer.totalPurchases * 0.05;
    }
    
    const shipping = customer.address.country === "US" 
      ? customer.address.zone.baseRate 
      : customer.address.zone.baseRate * 1.5;
    
    return invoice.subtotal - discount + shipping;
  }
}
```

```
YOUR ANSWER:

Smell: 
Why: 
Fix: 

```

---

## Snippet 5

```typescript
function saveUser(user: User, sendEmail: boolean): void {
  db.users.save(user);
  
  if (sendEmail) {
    emailService.sendWelcome(user.email);
  }
}

// Called as:
saveUser(newUser, true);
saveUser(existingUser, false);
```

```
YOUR ANSWER:

Smell: 
Why: 
Fix: 

```

---

## Snippet 6

```typescript
class UserService {
  private cache: Map<string, User> = new Map();
  
  getUser(id: string): User | null {
    if (this.cache.has(id)) {
      return this.cache.get(id)!;
    }
    
    const user = db.users.find(id);
    if (user) {
      this.cache.set(id, user);
    }
    
    return user ?? null;
  }
}
```

```
YOUR ANSWER:

Smell: 
Why: 
Fix: 

```

---

## Snippet 7

```typescript
function calculatePrice(basePrice: number, userType: string): number {
  if (userType === "vip") {
    return basePrice * 0.8;
  } else if (userType === "regular") {
    return basePrice * 0.95;
  } else if (userType === "new") {
    return basePrice * 0.9;
  }
  return basePrice;
}

function calculateShipping(weight: number, userType: string): number {
  if (userType === "vip") {
    return 0;
  } else if (userType === "regular") {
    return weight * 0.5;
  } else if (userType === "new") {
    return weight * 0.75;
  }
  return weight * 1;
}

function calculateLoyaltyPoints(amount: number, userType: string): number {
  if (userType === "vip") {
    return amount * 3;
  } else if (userType === "regular") {
    return amount * 2;
  } else if (userType === "new") {
    return amount * 1;
  }
  return 0;
}
```

```
YOUR ANSWER:

Smell: 
Why: 
Fix: 

```

---

## Snippet 8

```typescript
// In file: userController.ts
// Last modified: 2019

function legacyUserValidation(user: any): boolean {
  // Old validation logic - DO NOT USE
  // Replaced by UserValidator class
  // Keeping for reference
  return user.name && user.email;
}
```

```
YOUR ANSWER:

Smell: 
Why: 
Fix: 

```

---

## Snippet 9

```typescript
class Rectangle {
  constructor(
    public width: number,
    public height: number
  ) {}
}

class AreaCalculator {
  calculate(rectangle: Rectangle): number {
    return rectangle.width * rectangle.height;
  }
}
```

```
YOUR ANSWER:

Smell: 
Why: 
Fix: 

```

---

## Snippet 10

```typescript
function processOrder(order: Order): void {
  const total = order.items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);
  
  const tax = total * 0.21;
  const shipping = total > 100 ? 0 : 9.99;
  const finalTotal = total + tax + shipping;
  
  order.total = finalTotal;
  db.orders.save(order);
}
```

```
YOUR ANSWER:

Smell: 
Why: 
Fix: 

```

---

## Checklist

- [ ] I identified the specific smell, not just "bad code"
- [ ] My "why" explains the actual problem
- [ ] My "fix" is concrete and actionable

---

## Solutions

<details>
<summary>👉 Click to reveal AFTER completing all snippets</summary>

### Snippet 1: Long Parameter List

```
Smell: Long Parameter List (8 parameters)
Why: Hard to remember order, easy to mix up, hard to read at call site
Fix: Group into an object: processUser(userData: UserData)
```

---

### Snippet 2: Message Chain

```
Smell: Message Chain (a.b().c().d().e())
Why: Violates Law of Demeter. If any intermediate structure changes, this breaks.
     OrderService knows too much about Customer → Address → City → Zone internals.
Fix: Ask order directly: order.getShippingRate() — let Order handle the chain internally.
```

---

### Snippet 3: Long Method + God Class

```
Smell: Long Method (150 lines) + God Class (does everything)
Why: Impossible to test, understand, or modify one part without risking others.
     Mixes validation, calculation, formatting, PDF, email, analytics.
Fix: Extract classes: DataValidator, Calculator, HtmlBuilder, PdfGenerator, 
     EmailSender, AnalyticsLogger. ReportGenerator becomes an orchestrator.
```

---

### Snippet 4: Feature Envy

```
Smell: Feature Envy
Why: InvoiceCalculator uses customer's data more than its own.
     It accesses customer.loyaltyYears, customer.type, customer.totalPurchases,
     customer.address.country, customer.address.zone.baseRate.
Fix: Move discount logic to Customer: customer.calculateDiscount().
     Move shipping logic to Address: address.calculateShipping().
```

---

### Snippet 5: Boolean Flag Parameter

```
Smell: Boolean Flag Parameter
Why: The boolean changes function behavior. Caller sees saveUser(user, true) 
     which is unclear. The function does 2 different things.
Fix: Split into two functions: saveUser(user) and saveUserAndNotify(user).
     Or: saveUser(user) + emailService.sendWelcome(user) separately.
```

---

### Snippet 6: None ✓

```
Smell: None — This code is clean
Why: Simple caching pattern, single responsibility, clear logic.
Fix: No fix needed. This is acceptable code.
```

**Note:** Not every snippet has a smell. This was a trap to test if you call everything "bad".

---

### Snippet 7: Duplicate Code + Primitive Obsession

```
Smell: Duplicate Code + Primitive Obsession
Why: Same if/else structure repeated 3 times. userType as string instead of object.
     If you add a new user type, you change 3 places.
Fix: Create a UserType class/object with methods: getDiscountRate(), 
     getShippingMultiplier(), getLoyaltyMultiplier(). Or use a config object/map.
```

```typescript
// Example fix:
const USER_CONFIG = {
  vip: { discount: 0.2, shipping: 0, loyalty: 3 },
  regular: { discount: 0.05, shipping: 0.5, loyalty: 2 },
  new: { discount: 0.1, shipping: 0.75, loyalty: 1 },
};

function calculatePrice(basePrice: number, userType: string): number {
  const discount = USER_CONFIG[userType]?.discount ?? 0;
  return basePrice * (1 - discount);
}
```

---

### Snippet 8: Dead Code

```
Smell: Dead Code (commented/unused code)
Why: Adds confusion, maintenance burden. "DO NOT USE" but still exists.
     Git remembers history — no need to keep "for reference".
Fix: Delete it. If you need it later, check git history.
```

---

### Snippet 9: None ✓

```
Smell: None — This code is clean
Why: Simple, focused classes. Rectangle holds data, AreaCalculator calculates.
     Some might argue AreaCalculator could be a method on Rectangle, but both 
     designs are valid. This is not Feature Envy because the calculation is 
     trivial and uses only public properties.
Fix: No fix needed. Could optionally move calculate() into Rectangle.
```

---

### Snippet 10: Magic Numbers

```
Smell: Magic Numbers
Why: 0.21, 100, 9.99 have no explanation. What is 0.21? Tax rate? Which country?
     If tax rate changes, you have to find all "0.21" in the codebase.
Fix: Extract to named constants: TAX_RATE = 0.21, FREE_SHIPPING_THRESHOLD = 100,
     SHIPPING_COST = 9.99
```

```typescript
// Fixed:
const TAX_RATE = 0.21;
const FREE_SHIPPING_THRESHOLD = 100;
const STANDARD_SHIPPING_COST = 9.99;

function processOrder(order: Order): void {
  const total = order.items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);
  
  const tax = total * TAX_RATE;
  const shipping = total > FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const finalTotal = total + tax + shipping;
  
  order.total = finalTotal;
  db.orders.save(order);
}
```

---

### Summary Table

```
┌──────────┬──────────────────────────┬─────────────────────────────┐
│ Snippet  │ Smell                    │ Key Fix                     │
├──────────┼──────────────────────────┼─────────────────────────────┤
│ 1        │ Long Parameter List      │ Use object parameter        │
│ 2        │ Message Chain            │ Ask, don't dig              │
│ 3        │ Long Method + God Class  │ Extract classes             │
│ 4        │ Feature Envy             │ Move logic to data owner    │
│ 5        │ Boolean Flag             │ Split into two functions    │
│ 6        │ None ✓                   │ —                           │
│ 7        │ Duplicate + Primitive    │ Config object or class      │
│ 8        │ Dead Code                │ Delete it                   │
│ 9        │ None ✓                   │ —                           │
│ 10       │ Magic Numbers            │ Named constants             │
└──────────┴──────────────────────────┴─────────────────────────────┘
```

---

### Your Score Guide

```
10/10 correct → Senior-level smell detection
8-9 correct  → Strong mid-level
6-7 correct  → Good foundation, keep practicing
< 6 correct  → Review the smell families and try again
```

</details>
