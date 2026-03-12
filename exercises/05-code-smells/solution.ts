// ============================================================
// EXERCISE 5: CODE SMELLS - COMPLETE SOLUTIONS
// ============================================================

// ============ SNIPPET 1: LONG PARAMETER LIST ============

// ❌ BAD - 8 parameters, hard to read and use
function processUser_bad(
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

// ✅ GOOD - Use an object parameter
interface UserData {
  name: string;
  email: string;
  age: number;
  country: string;
  role: string;
  department: string;
  isActive: boolean;
  createdAt: Date;
}

function processUser(userData: UserData) {
  // ...
}

// ============ SNIPPET 2: MESSAGE CHAIN ============

// ❌ BAD - Violates Law of Demeter (a.b().c().d().e())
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

class OrderService_bad {
  calculateShipping(order: Order): number {
    const address = order.getCustomer().getAddress();
    const city = address.getCity();
    const zone = city.getZone();
    const rate = zone.getShippingRate();

    return order.getWeight() * rate;
  }
}

// ✅ GOOD - Ask, don't dig
interface OrderWithShipping {
  getWeight(): number;
  getShippingRate(): number; // Order handles the chain internally
}

class OrderService {
  calculateShipping(order: OrderWithShipping): number {
    return order.getWeight() * order.getShippingRate();
  }
}

// ============ SNIPPET 3: LONG METHOD + GOD CLASS ============

// ❌ BAD - 150 lines doing everything
interface SalesData {
  items: { name: string; amount: number }[];
}

interface Report {
  html: string;
  pdf: Buffer;
}

class ReportGenerator_bad {
  generate(data: SalesData): Report {
    // ... 150 lines that:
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

// ✅ GOOD - Split into focused classes
class DataValidator {
  validate(data: SalesData): boolean {
    return data.items.length > 0;
  }
}

class SalesCalculator {
  calculateTotals(data: SalesData): number {
    return data.items.reduce((sum, item) => sum + item.amount, 0);
  }

  calculateAverage(data: SalesData): number {
    const total = this.calculateTotals(data);
    return total / data.items.length;
  }
}

class HtmlBuilder {
  buildHeader(): string {
    return "<header>Report</header>";
  }
  buildBody(data: SalesData): string {
    return `<body>${data.items.length} items</body>`;
  }
  buildFooter(): string {
    return "<footer>End</footer>";
  }
}

class PdfGenerator {
  generate(html: string): Buffer {
    return Buffer.from(html);
  }
}

class ReportGenerator {
  constructor(
    private validator: DataValidator,
    private calculator: SalesCalculator,
    private htmlBuilder: HtmlBuilder,
    private pdfGenerator: PdfGenerator
  ) {}

  generate(data: SalesData): Report {
    this.validator.validate(data);
    const html =
      this.htmlBuilder.buildHeader() +
      this.htmlBuilder.buildBody(data) +
      this.htmlBuilder.buildFooter();
    const pdf = this.pdfGenerator.generate(html);
    return { html, pdf };
  }
}

// ============ SNIPPET 4: FEATURE ENVY ============

// ❌ BAD - InvoiceCalculator uses Customer's data more than its own
interface CustomerAddress {
  country: string;
  zone: { baseRate: number };
}

interface CustomerData {
  loyaltyYears: number;
  type: string;
  totalPurchases: number;
  address: CustomerAddress;
}

interface Invoice {
  customer: CustomerData;
  subtotal: number;
}

class InvoiceCalculator_bad {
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

// ✅ GOOD - Move logic to the data owner
class Customer {
  constructor(
    public loyaltyYears: number,
    public type: string,
    public totalPurchases: number,
    public address: CustomerAddress
  ) {}

  calculateDiscount(): number {
    let discount = 0;
    if (this.loyaltyYears > 5) {
      discount = this.totalPurchases * 0.1;
    }
    if (this.type === "vip") {
      discount += this.totalPurchases * 0.05;
    }
    return discount;
  }

  calculateShipping(): number {
    return this.address.country === "US"
      ? this.address.zone.baseRate
      : this.address.zone.baseRate * 1.5;
  }
}

interface InvoiceWithCustomer {
  customer: Customer;
  subtotal: number;
}

class InvoiceCalculator {
  calculate(invoice: InvoiceWithCustomer): number {
    return (
      invoice.subtotal -
      invoice.customer.calculateDiscount() +
      invoice.customer.calculateShipping()
    );
  }
}

// ============ SNIPPET 5: BOOLEAN FLAG PARAMETER ============

// ❌ BAD - Boolean changes function behavior
interface User {
  id: string;
  email: string;
}

const db = { users: { save: (user: User) => {} } };
const emailService = { sendWelcome: (email: string) => {} };

function saveUser_bad(user: User, sendEmail: boolean): void {
  db.users.save(user);

  if (sendEmail) {
    emailService.sendWelcome(user.email);
  }
}

// Called as:
// saveUser(newUser, true);  // What does true mean?
// saveUser(existingUser, false);

// ✅ GOOD - Split into two functions with clear names
function saveUser(user: User): void {
  db.users.save(user);
}

function saveUserAndNotify(user: User): void {
  db.users.save(user);
  emailService.sendWelcome(user.email);
}

// Or: Call them separately
// saveUser(newUser);
// emailService.sendWelcome(newUser.email);

// ============ SNIPPET 6: NO SMELL (TRAP) ============

// ✅ This code is CLEAN - Simple caching pattern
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
    // Simulated DB lookup
    return null;
  }
}

// This is NOT a smell because:
// - Single responsibility (get user with caching)
// - Clear logic flow
// - Cache + DB lookup is a common, valid pattern

// ============ SNIPPET 7: DUPLICATE CODE + PRIMITIVE OBSESSION ============

// ❌ BAD - Same if/else structure repeated 3 times
function calculatePrice_bad(basePrice: number, userType: string): number {
  if (userType === "vip") {
    return basePrice * 0.8;
  } else if (userType === "regular") {
    return basePrice * 0.95;
  } else if (userType === "new") {
    return basePrice * 0.9;
  }
  return basePrice;
}

function calculateShipping_bad(weight: number, userType: string): number {
  if (userType === "vip") {
    return 0;
  } else if (userType === "regular") {
    return weight * 0.5;
  } else if (userType === "new") {
    return weight * 0.75;
  }
  return weight * 1;
}

function calculateLoyaltyPoints_bad(amount: number, userType: string): number {
  if (userType === "vip") {
    return amount * 3;
  } else if (userType === "regular") {
    return amount * 2;
  } else if (userType === "new") {
    return amount * 1;
  }
  return 0;
}

// ✅ GOOD - Config object eliminates duplication
interface UserTypeConfig {
  discountMultiplier: number;
  shippingMultiplier: number;
  loyaltyMultiplier: number;
}

const USER_CONFIG: Record<string, UserTypeConfig> = {
  vip: { discountMultiplier: 0.8, shippingMultiplier: 0, loyaltyMultiplier: 3 },
  regular: {
    discountMultiplier: 0.95,
    shippingMultiplier: 0.5,
    loyaltyMultiplier: 2,
  },
  new: {
    discountMultiplier: 0.9,
    shippingMultiplier: 0.75,
    loyaltyMultiplier: 1,
  },
  default: {
    discountMultiplier: 1,
    shippingMultiplier: 1,
    loyaltyMultiplier: 0,
  },
};

function getConfig(userType: string): UserTypeConfig {
  return USER_CONFIG[userType] ?? USER_CONFIG.default;
}

function calculatePrice(basePrice: number, userType: string): number {
  return basePrice * getConfig(userType).discountMultiplier;
}

function calculateShipping(weight: number, userType: string): number {
  return weight * getConfig(userType).shippingMultiplier;
}

function calculateLoyaltyPoints(amount: number, userType: string): number {
  return amount * getConfig(userType).loyaltyMultiplier;
}

// ============ SNIPPET 8: DEAD CODE ============

// ❌ BAD - Commented/unused code
// In file: userController.ts
// Last modified: 2019

function legacyUserValidation(user: any): boolean {
  // Old validation logic - DO NOT USE
  // Replaced by UserValidator class
  // Keeping for reference
  return user.name && user.email;
}

// ✅ GOOD - Delete it. Git remembers history.
// (The function above should simply be deleted)

// ============ SNIPPET 9: NO SMELL (TRAP) ============

// ✅ This code is CLEAN
class Rectangle {
  constructor(public width: number, public height: number) {}
}

class AreaCalculator {
  calculate(rectangle: Rectangle): number {
    return rectangle.width * rectangle.height;
  }
}

// This is NOT a smell because:
// - Both classes are simple and focused
// - Rectangle holds data, AreaCalculator calculates
// - Using public properties for simple data is fine
// - Could optionally merge, but both designs are valid

// ============ SNIPPET 10: MAGIC NUMBERS ============

// ❌ BAD - Hardcoded values without explanation
interface OrderItem {
  price: number;
  quantity: number;
}

interface OrderData {
  items: OrderItem[];
  total?: number;
}

const ordersDb = { save: (order: OrderData) => {} };

function processOrder_bad(order: OrderData): void {
  const total = order.items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  const tax = total * 0.21; // What is 0.21?
  const shipping = total > 100 ? 0 : 9.99; // What are these numbers?
  const finalTotal = total + tax + shipping;

  order.total = finalTotal;
  ordersDb.save(order);
}

// ✅ GOOD - Named constants
const TAX_RATE = 0.21;
const FREE_SHIPPING_THRESHOLD = 100;
const STANDARD_SHIPPING_COST = 9.99;

function processOrder(order: OrderData): void {
  const total = order.items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  const tax = total * TAX_RATE;
  const shipping = total > FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const finalTotal = total + tax + shipping;

  order.total = finalTotal;
  ordersDb.save(order);
}

// ============ SUMMARY TABLE ============
/*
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
*/

// ============ CODE SMELL FAMILIES REFERENCE ============
/*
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
*/

export {
  processUser,
  OrderService,
  ReportGenerator,
  InvoiceCalculator,
  saveUser,
  saveUserAndNotify,
  UserService,
  calculatePrice,
  calculateShipping,
  calculateLoyaltyPoints,
  processOrder,
};
