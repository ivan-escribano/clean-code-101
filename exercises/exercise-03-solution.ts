// ============================================================
// EXERCISE 3: SRP + REFACTORING - COMPLETE SOLUTION
// ============================================================

// ============ CONSTANTS ============

const VIP_DISCOUNT_RATE = 0.2;
const REGULAR_DISCOUNT_RATE = 0.1;
const REGULAR_DISCOUNT_THRESHOLD = 100;
const TAX_RATE = 0.21;
const LOYALTY_POINTS_DIVISOR = 10;
const INVOICE_DUE_DAYS = 30;

// ============ TYPES ============

interface User {
  id: string;
  email: string;
  type: "vip" | "regular" | "basic";
  loyaltyPoints: number;
}

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
}

interface Invoice {
  id: string;
  orderId: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  issuedAt: string;
  dueDate: string;
}

interface PricingInput {
  items: { price: number; quantity: number }[];
  userType: User["type"];
}

interface PricingResult {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  loyaltyPoints: number;
}

type OrderResult =
  | { success: true; order: Order }
  | { success: false; error: string };

// ============ DATABASE (MOCK) ============

const db = {
  users: new Map<string, User>(),
  products: new Map<string, Product>(),
  orders: new Map<string, Order>(),
  invoices: new Map<string, Invoice>(),
};

// ============ EXTERNAL SERVICES (MOCKS) ============

function sendEmail(to: string, subject: string, body: string): void {
  console.log(`[EMAIL] To: ${to} | Subject: ${subject}`);
}

function callExternalPaymentAPI(amount: number, userId: string): boolean {
  console.log(`[PAYMENT API] Charging $${amount} to user ${userId}`);
  return true;
}

// ============ REPOSITORIES ============
// Responsibility: Data access abstraction

class UserRepository {
  findById(id: string): User | undefined {
    return db.users.get(id);
  }

  update(user: User): void {
    db.users.set(user.id, user);
  }
}

class ProductRepository {
  findById(id: string): Product | undefined {
    return db.products.get(id);
  }

  update(product: Product): void {
    db.products.set(product.id, product);
  }
}

class OrderRepository {
  save(order: Order): void {
    db.orders.set(order.id, order);
  }

  findById(id: string): Order | undefined {
    return db.orders.get(id);
  }

  update(order: Order): void {
    db.orders.set(order.id, order);
  }
}

class InvoiceRepository {
  save(invoice: Invoice): void {
    db.invoices.set(invoice.id, invoice);
  }
}

// ============ VALIDATION SERVICE ============
// Responsibility: Validate order data

class ValidationService {
  constructor(private productRepository: ProductRepository) {}

  validateItems(
    items: { productId: string; quantity: number }[]
  ): string | null {
    if (!items || items.length === 0) {
      return "Order must have at least one item";
    }

    for (const item of items) {
      const product = this.productRepository.findById(item.productId);

      if (!product) {
        return `Product ${item.productId} not found`;
      }

      if (product.stock < item.quantity) {
        return `Insufficient stock for ${product.name}`;
      }
    }

    return null;
  }
}

// ============ PRICING SERVICE ============
// Responsibility: Calculate prices, discounts, taxes

class PricingService {
  calculate(input: PricingInput): PricingResult {
    const subtotal = this.calculateSubtotal(input.items);
    const discount = this.calculateDiscount(input.userType, subtotal);
    const taxable = subtotal - discount;
    const tax = this.calculateTax(taxable);
    const total = taxable + tax;
    const loyaltyPoints = this.calculateLoyaltyPoints(total);

    return { subtotal, discount, tax, total, loyaltyPoints };
  }

  private calculateSubtotal(
    items: { price: number; quantity: number }[]
  ): number {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  private calculateDiscount(userType: User["type"], subtotal: number): number {
    if (userType === "vip") return subtotal * VIP_DISCOUNT_RATE;
    if (userType === "regular" && subtotal > REGULAR_DISCOUNT_THRESHOLD) {
      return subtotal * REGULAR_DISCOUNT_RATE;
    }
    return 0;
  }

  private calculateTax(amount: number): number {
    return amount * TAX_RATE;
  }

  private calculateLoyaltyPoints(total: number): number {
    return Math.floor(total / LOYALTY_POINTS_DIVISOR);
  }
}

// ============ INVENTORY SERVICE ============
// Responsibility: Manage stock

class InventoryService {
  constructor(private productRepository: ProductRepository) {}

  reserve(items: { productId: string; quantity: number }[]): void {
    for (const item of items) {
      const product = this.productRepository.findById(item.productId)!;
      product.stock -= item.quantity;
      this.productRepository.update(product);
    }
  }

  restore(items: { productId: string; quantity: number }[]): void {
    for (const item of items) {
      const product = this.productRepository.findById(item.productId)!;
      product.stock += item.quantity;
      this.productRepository.update(product);
    }
  }
}

// ============ PAYMENT SERVICE ============
// Responsibility: Process payments

class PaymentService {
  charge(userId: string, amount: number): boolean {
    return callExternalPaymentAPI(amount, userId);
  }
}

// ============ INVOICE SERVICE ============
// Responsibility: Generate invoices

class InvoiceService {
  constructor(private invoiceRepository: InvoiceRepository) {}

  generate(order: Order): Invoice {
    const invoice: Invoice = {
      id: `INV-${Date.now()}`,
      orderId: order.id,
      userId: order.userId,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      tax: order.tax,
      total: order.total,
      issuedAt: new Date().toISOString(),
      dueDate: this.calculateDueDate(),
    };

    this.invoiceRepository.save(invoice);
    return invoice;
  }

  private calculateDueDate(): string {
    const date = new Date();
    date.setDate(date.getDate() + INVOICE_DUE_DAYS);
    return date.toISOString();
  }
}

// ============ NOTIFICATION SERVICE ============
// Responsibility: Send notifications

class NotificationService {
  sendOrderConfirmation(email: string, order: Order): void {
    sendEmail(
      email,
      `Order ${order.id} Confirmed`,
      `Your order of $${order.total.toFixed(2)} has been confirmed.`
    );
  }

  sendShippingNotification(email: string, orderId: string): void {
    sendEmail(email, `Order ${orderId} Shipped`, "Your order is on its way!");
  }

  sendCancellation(email: string, orderId: string): void {
    sendEmail(
      email,
      `Order ${orderId} Cancelled`,
      "Your order has been cancelled."
    );
  }

  sendInvoice(email: string, invoice: Invoice): void {
    sendEmail(
      email,
      `Invoice ${invoice.id}`,
      `Your invoice for $${invoice.total.toFixed(2)} is attached.`
    );
  }
}

// ============ LOYALTY SERVICE ============
// Responsibility: Manage loyalty points

class LoyaltyService {
  constructor(private userRepository: UserRepository) {}

  addPoints(user: User, points: number): void {
    user.loyaltyPoints += points;
    this.userRepository.update(user);
  }
}

// ============ ORDER SERVICE (ORCHESTRATOR) ============
// Responsibility: Coordinate the order flow

class OrderService {
  constructor(
    private userRepository: UserRepository,
    private productRepository: ProductRepository,
    private orderRepository: OrderRepository,
    private validationService: ValidationService,
    private pricingService: PricingService,
    private inventoryService: InventoryService,
    private paymentService: PaymentService,
    private invoiceService: InvoiceService,
    private notificationService: NotificationService,
    private loyaltyService: LoyaltyService
  ) {}

  createOrder(
    userId: string,
    items: { productId: string; quantity: number }[]
  ): OrderResult {
    // 1. Fetch user
    const user = this.userRepository.findById(userId);
    if (!user) {
      return { success: false, error: "User not found" };
    }

    // 2. Validate items
    const validationError = this.validationService.validateItems(items);
    if (validationError) {
      return { success: false, error: validationError };
    }

    // 3. Calculate pricing
    const pricingInput = this.buildPricingInput(items, user.type);
    const pricing = this.pricingService.calculate(pricingInput);

    // 4. Process payment
    if (!this.paymentService.charge(userId, pricing.total)) {
      return { success: false, error: "Payment failed" };
    }

    // 5. Reserve inventory
    this.inventoryService.reserve(items);

    // 6. Create & save order
    const order = this.buildOrder(userId, items, pricing);
    this.orderRepository.save(order);

    // 7. Generate invoice
    const invoice = this.invoiceService.generate(order);

    // 8. Add loyalty points
    this.loyaltyService.addPoints(user, pricing.loyaltyPoints);

    // 9. Send notifications
    this.notificationService.sendOrderConfirmation(user.email, order);
    this.notificationService.sendInvoice(user.email, invoice);

    return { success: true, order };
  }

  cancelOrder(orderId: string): boolean {
    const order = this.orderRepository.findById(orderId);
    if (!order || order.status !== "confirmed") {
      return false;
    }

    const user = this.userRepository.findById(order.userId)!;

    this.inventoryService.restore(order.items);

    order.status = "cancelled";
    this.orderRepository.update(order);

    this.notificationService.sendCancellation(user.email, orderId);

    return true;
  }

  shipOrder(orderId: string): boolean {
    const order = this.orderRepository.findById(orderId);
    if (!order || order.status !== "confirmed") {
      return false;
    }

    const user = this.userRepository.findById(order.userId)!;

    order.status = "shipped";
    this.orderRepository.update(order);

    this.notificationService.sendShippingNotification(user.email, orderId);

    return true;
  }

  // -------- PRIVATE HELPERS --------

  private buildPricingInput(
    items: { productId: string; quantity: number }[],
    userType: User["type"]
  ): PricingInput {
    return {
      items: items.map((item) => ({
        price: this.productRepository.findById(item.productId)!.price,
        quantity: item.quantity,
      })),
      userType,
    };
  }

  private buildOrder(
    userId: string,
    items: { productId: string; quantity: number }[],
    pricing: PricingResult
  ): Order {
    return {
      id: `ORD-${Date.now()}`,
      userId,
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: this.productRepository.findById(item.productId)!.price,
      })),
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      tax: pricing.tax,
      total: pricing.total,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };
  }
}

// ============ WIRING (DEPENDENCY INJECTION) ============

const userRepository = new UserRepository();
const productRepository = new ProductRepository();
const orderRepository = new OrderRepository();
const invoiceRepository = new InvoiceRepository();

const validationService = new ValidationService(productRepository);
const pricingService = new PricingService();
const inventoryService = new InventoryService(productRepository);
const paymentService = new PaymentService();
const invoiceService = new InvoiceService(invoiceRepository);
const notificationService = new NotificationService();
const loyaltyService = new LoyaltyService(userRepository);

const orderService = new OrderService(
  userRepository,
  productRepository,
  orderRepository,
  validationService,
  pricingService,
  inventoryService,
  paymentService,
  invoiceService,
  notificationService,
  loyaltyService
);

// ============ TEST DATA ============

db.users.set("user-1", {
  id: "user-1",
  email: "test@example.com",
  type: "vip",
  loyaltyPoints: 0,
});

db.products.set("prod-1", {
  id: "prod-1",
  name: "Laptop",
  price: 999.99,
  stock: 10,
});

db.products.set("prod-2", {
  id: "prod-2",
  name: "Mouse",
  price: 29.99,
  stock: 50,
});

// ============ TEST EXECUTION ============

console.log("=== Creating Order ===\n");

const result = orderService.createOrder("user-1", [
  { productId: "prod-1", quantity: 1 },
  { productId: "prod-2", quantity: 2 },
]);

console.log("\n=== Result ===");
console.log(result);

console.log("\n=== User After Order ===");
console.log(db.users.get("user-1"));

console.log("\n=== Products After Order ===");
console.log(db.products.get("prod-1"));
console.log(db.products.get("prod-2"));

if (result.success) {
  console.log("\n=== Shipping Order ===\n");
  orderService.shipOrder(result.order.id);
  console.log("\n=== Order After Shipping ===");
  console.log(db.orders.get(result.order.id));
}

// ============ ARCHITECTURE SUMMARY ============
/*
┌─────────────────────────────────────────────────────────────┐
│                    FINAL ARCHITECTURE                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  REPOSITORIES (4) - Data Access                             │
│  ├── UserRepository                                         │
│  ├── ProductRepository                                      │
│  ├── OrderRepository                                        │
│  └── InvoiceRepository                                      │
│                                                             │
│  SERVICES (7) - Business Logic                              │
│  ├── ValidationService                                      │
│  ├── PricingService                                         │
│  ├── InventoryService                                       │
│  ├── PaymentService                                         │
│  ├── InvoiceService                                         │
│  ├── NotificationService                                    │
│  └── LoyaltyService                                         │
│                                                             │
│  ORCHESTRATOR (1) - Coordination                            │
│  └── OrderService                                           │
│                                                             │
│  KEY PRINCIPLES:                                            │
│  ✓ Single Responsibility: Each class has one reason to change│
│  ✓ Dependency Injection: Services receive dependencies      │
│  ✓ Repository Pattern: Data access is abstracted            │
│  ✓ Orchestrator Pattern: OrderService coordinates only      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
*/

export { orderService, OrderService };
