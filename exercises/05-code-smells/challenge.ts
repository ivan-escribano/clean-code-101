// ============================================================
// EXERCISE 5: CODE SMELLS - CHALLENGE
// ============================================================
// For each snippet:
//   1. Name the smell (or "None" if clean)
//   2. One sentence: Why is it a problem?
//   3. One sentence: How to fix it?
//
// Write your answers as comments below each snippet.
// ============================================================

// ============ SNIPPET 1 ============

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

// Smell:
// Why:
// Fix:

// ============ SNIPPET 2 ============

interface Zone {
  getShippingRate(): number;
}
interface City {
  getZone(): Zone;
}
interface Address {
  getCity(): City;
}
interface Customer {
  getAddress(): Address;
}
interface Order {
  getCustomer(): Customer;
  getWeight(): number;
}

class OrderService {
  calculateShipping(order: Order): number {
    const address = order.getCustomer().getAddress();
    const city = address.getCity();
    const zone = city.getZone();
    const rate = zone.getShippingRate();

    return order.getWeight() * rate;
  }
}

// Smell:
// Why:
// Fix:

// ============ SNIPPET 3 ============

interface SalesData {
  items: { name: string; amount: number }[];
}
interface Report {
  html: string;
  pdf: Buffer;
}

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
    return { html: "", pdf: Buffer.from("") };
  }
}

// Smell:
// Why:
// Fix:

// ============ SNIPPET 4 ============

interface CustomerData {
  loyaltyYears: number;
  type: string;
  totalPurchases: number;
  address: {
    country: string;
    zone: { baseRate: number };
  };
}

interface Invoice {
  customer: CustomerData;
  subtotal: number;
}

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

    const shipping =
      customer.address.country === "US"
        ? customer.address.zone.baseRate
        : customer.address.zone.baseRate * 1.5;

    return invoice.subtotal - discount + shipping;
  }
}

// Smell:
// Why:
// Fix:

// ============ SNIPPET 5 ============

interface User {
  id: string;
  email: string;
}

const db = { users: { save: (user: User) => {} } };
const emailService = { sendWelcome: (email: string) => {} };

function saveUser(user: User, sendEmail: boolean): void {
  db.users.save(user);

  if (sendEmail) {
    emailService.sendWelcome(user.email);
  }
}

// Called as:
// saveUser(newUser, true);
// saveUser(existingUser, false);

// Smell:
// Why:
// Fix:

// ============ SNIPPET 6 ============

class UserService {
  private cache: Map<string, User> = new Map();

  getUser(id: string): User | null {
    if (this.cache.has(id)) {
      return this.cache.get(id)!;
    }

    const user = this.findInDb(id);
    if (user) {
      this.cache.set(id, user);
    }

    return user ?? null;
  }

  private findInDb(id: string): User | null {
    return null; // Simulated
  }
}

// Smell:
// Why:
// Fix:

// ============ SNIPPET 7 ============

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

// Smell:
// Why:
// Fix:

// ============ SNIPPET 8 ============

// In file: userController.ts
// Last modified: 2019

function legacyUserValidation(user: any): boolean {
  // Old validation logic - DO NOT USE
  // Replaced by UserValidator class
  // Keeping for reference
  return user.name && user.email;
}

// Smell:
// Why:
// Fix:

// ============ SNIPPET 9 ============

class Rectangle {
  constructor(public width: number, public height: number) {}
}

class AreaCalculator {
  calculate(rectangle: Rectangle): number {
    return rectangle.width * rectangle.height;
  }
}

// Smell:
// Why:
// Fix:

// ============ SNIPPET 10 ============

interface OrderData {
  items: { price: number; quantity: number }[];
  total?: number;
}

const ordersDb = { save: (order: OrderData) => {} };

function processOrder(order: OrderData): void {
  const total = order.items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  const tax = total * 0.21;
  const shipping = total > 100 ? 0 : 9.99;
  const finalTotal = total + tax + shipping;

  order.total = finalTotal;
  ordersDb.save(order);
}

// Smell:
// Why:
// Fix:

export {};
