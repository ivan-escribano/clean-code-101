# Exercise 3: SRP + Refactoring

**Format:** Progressive Case (3 Phases)  
**Time:** ~45 minutes  
**Skill:** Identify responsibilities, extract classes, orchestrate

---

## The Scenario

You inherited a "God Class" from a developer who left the company. The `OrderService` class handles everything related to orders. It works, but every time someone needs to change something, they break something else.

Your mission: Refactor it into clean, single-responsibility modules.

---

## The God Class

```typescript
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

// ============ MOCKS ============

const db = {
  users: new Map<string, User>(),
  products: new Map<string, Product>(),
  orders: new Map<string, Order>(),
  invoices: new Map<string, Invoice>(),
};

function sendEmail(to: string, subject: string, body: string): void {
  console.log(`[EMAIL] To: ${to} | Subject: ${subject}`);
}

function sendSMS(phone: string, message: string): void {
  console.log(`[SMS] To: ${phone} | Message: ${message}`);
}

function callExternalPaymentAPI(amount: number, userId: string): boolean {
  console.log(`[PAYMENT API] Charging $${amount} to user ${userId}`);
  return true; // Simulate success
}

// ============ THE GOD CLASS ============

class OrderService {
  // ---------- VALIDATION ----------
  validateOrder(userId: string, items: { productId: string; quantity: number }[]): string | null {
    const user = db.users.get(userId);
    if (!user) {
      return "User not found";
    }

    if (!items || items.length === 0) {
      return "Order must have at least one item";
    }

    for (const item of items) {
      const product = db.products.get(item.productId);
      if (!product) {
        return `Product ${item.productId} not found`;
      }
      if (product.stock < item.quantity) {
        return `Insufficient stock for ${product.name}`;
      }
    }

    return null; // Valid
  }

  // ---------- PRICING ----------
  calculateSubtotal(items: { productId: string; quantity: number }[]): number {
    let subtotal = 0;
    for (const item of items) {
      const product = db.products.get(item.productId)!;
      subtotal += product.price * item.quantity;
    }
    return subtotal;
  }

  calculateDiscount(userId: string, subtotal: number): number {
    const user = db.users.get(userId)!;
    
    if (user.type === "vip") {
      return subtotal * 0.2;
    } else if (user.type === "regular" && subtotal > 100) {
      return subtotal * 0.1;
    }
    return 0;
  }

  calculateTax(amount: number): number {
    return amount * 0.21;
  }

  calculateLoyaltyPoints(total: number): number {
    return Math.floor(total / 10);
  }

  // ---------- INVENTORY ----------
  reserveStock(items: { productId: string; quantity: number }[]): void {
    for (const item of items) {
      const product = db.products.get(item.productId)!;
      product.stock -= item.quantity;
    }
  }

  restoreStock(items: { productId: string; quantity: number }[]): void {
    for (const item of items) {
      const product = db.products.get(item.productId)!;
      product.stock += item.quantity;
    }
  }

  // ---------- PAYMENT ----------
  processPayment(userId: string, amount: number): boolean {
    return callExternalPaymentAPI(amount, userId);
  }

  // ---------- ORDER PERSISTENCE ----------
  saveOrder(order: Order): void {
    db.orders.set(order.id, order);
  }

  getOrder(orderId: string): Order | undefined {
    return db.orders.get(orderId);
  }

  updateOrderStatus(orderId: string, status: Order["status"]): void {
    const order = db.orders.get(orderId);
    if (order) {
      order.status = status;
    }
  }

  // ---------- INVOICING ----------
  generateInvoice(order: Order): Invoice {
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
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    };
    db.invoices.set(invoice.id, invoice);
    return invoice;
  }

  // ---------- NOTIFICATIONS ----------
  sendOrderConfirmation(userId: string, order: Order): void {
    const user = db.users.get(userId)!;
    sendEmail(
      user.email,
      `Order ${order.id} Confirmed`,
      `Your order of $${order.total.toFixed(2)} has been confirmed.`
    );
  }

  sendShippingNotification(userId: string, order: Order): void {
    const user = db.users.get(userId)!;
    sendEmail(
      user.email,
      `Order ${order.id} Shipped`,
      `Your order is on its way!`
    );
  }

  sendInvoiceEmail(userId: string, invoice: Invoice): void {
    const user = db.users.get(userId)!;
    sendEmail(
      user.email,
      `Invoice ${invoice.id}`,
      `Your invoice for $${invoice.total.toFixed(2)} is attached.`
    );
  }

  // ---------- LOYALTY ----------
  addLoyaltyPoints(userId: string, points: number): void {
    const user = db.users.get(userId)!;
    user.loyaltyPoints += points;
  }

  // ---------- MAIN ORCHESTRATION ----------
  createOrder(userId: string, items: { productId: string; quantity: number }[]): Order | { error: string } {
    // Validate
    const validationError = this.validateOrder(userId, items);
    if (validationError) {
      return { error: validationError };
    }

    // Calculate pricing
    const subtotal = this.calculateSubtotal(items);
    const discount = this.calculateDiscount(userId, subtotal);
    const taxableAmount = subtotal - discount;
    const tax = this.calculateTax(taxableAmount);
    const total = taxableAmount + tax;

    // Process payment
    const paymentSuccess = this.processPayment(userId, total);
    if (!paymentSuccess) {
      return { error: "Payment failed" };
    }

    // Reserve inventory
    this.reserveStock(items);

    // Create order
    const order: Order = {
      id: `ORD-${Date.now()}`,
      userId,
      items: items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: db.products.get(item.productId)!.price,
      })),
      subtotal,
      discount,
      tax,
      total,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    // Save order
    this.saveOrder(order);

    // Generate invoice
    const invoice = this.generateInvoice(order);

    // Add loyalty points
    const points = this.calculateLoyaltyPoints(total);
    this.addLoyaltyPoints(userId, points);

    // Send notifications
    this.sendOrderConfirmation(userId, order);
    this.sendInvoiceEmail(userId, invoice);

    return order;
  }

  cancelOrder(orderId: string): boolean {
    const order = this.getOrder(orderId);
    if (!order || order.status !== "confirmed") {
      return false;
    }

    // Restore stock
    this.restoreStock(order.items);

    // Update status
    this.updateOrderStatus(orderId, "cancelled");

    // Notify user
    const user = db.users.get(order.userId)!;
    sendEmail(user.email, `Order ${orderId} Cancelled`, "Your order has been cancelled.");

    return true;
  }

  shipOrder(orderId: string): boolean {
    const order = this.getOrder(orderId);
    if (!order || order.status !== "confirmed") {
      return false;
    }

    this.updateOrderStatus(orderId, "shipped");
    this.sendShippingNotification(order.userId, order);

    return true;
  }
}
```

---

## Phase A: Identify Responsibilities

Before writing any code, list all the distinct responsibilities you see in this class.

**Question:** Who would ask for changes to each responsibility?

```
YOUR ANSWER:

List each responsibility and who "owns" it:

1. [Responsibility] — [Who asks for changes]
2. 
3. 
4. 
5. 
6. 
7. 

```

---

## Phase B: Extract First Service

Extract the **Pricing** responsibility into its own class.

**Constraints:**
- `PricingService` should handle: subtotal, discount, tax, loyalty points
- It should NOT know about database, users, or orders directly
- It receives only the data it needs

```typescript
// YOUR ANSWER: Create PricingService

```

---

## Phase C: Extract Remaining Services

Extract the rest into separate services. Keep `OrderService` as an orchestrator that delegates to specialized services.

**Target Structure:**

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  OrderService (orchestrator)                                    │
│       │                                                         │
│       ├── ValidationService                                     │
│       ├── PricingService                                        │
│       ├── InventoryService                                      │
│       ├── PaymentService                                        │
│       ├── OrderRepository                                       │
│       ├── InvoiceService                                        │
│       ├── NotificationService                                   │
│       └── LoyaltyService                                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

```typescript
// YOUR ANSWER: Full refactored code with all services


```

---

## Checklist Before Checking Solution

- [ ] Each service has ONE reason to change
- [ ] No service directly accesses `db` except repositories
- [ ] `OrderService.createOrder()` reads like a story (high-level steps)
- [ ] Services receive data, not IDs (they don't fetch their own dependencies)
- [ ] No circular dependencies between services

---

## Solution

<details>
<summary>👉 Click to reveal AFTER completing all phases</summary>

### Phase A: Responsibilities Found

```
1. Validation      — Product team (business rules for valid orders)
2. Pricing         — Finance team (discounts, tax rates, calculations)
3. Inventory       — Warehouse team (stock management)
4. Payment         — Finance/Payments team (payment processing)
5. Order Storage   — DBA/Backend team (how orders are persisted)
6. Invoicing       — Accounting team (invoice format, due dates)
7. Notifications   — Marketing/Comms team (email templates, channels)
8. Loyalty         — Marketing team (points rules, rewards)
```

**8 responsibilities = 8 reasons to change = needs splitting**

---

### Phase B: PricingService

```typescript
// ============ CONSTANTS ============

const VIP_DISCOUNT_RATE = 0.2;
const REGULAR_DISCOUNT_RATE = 0.1;
const REGULAR_DISCOUNT_THRESHOLD = 100;
const TAX_RATE = 0.21;
const LOYALTY_POINTS_PER_DOLLAR = 0.1;

// ============ PRICING SERVICE ============

interface PricingInput {
  items: { price: number; quantity: number }[];
  userType: "vip" | "regular" | "basic";
}

interface PricingResult {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  loyaltyPoints: number;
}

class PricingService {
  calculate(input: PricingInput): PricingResult {
    const subtotal = this.calculateSubtotal(input.items);
    const discount = this.calculateDiscount(input.userType, subtotal);
    const taxableAmount = subtotal - discount;
    const tax = this.calculateTax(taxableAmount);
    const total = taxableAmount + tax;
    const loyaltyPoints = this.calculateLoyaltyPoints(total);

    return { subtotal, discount, tax, total, loyaltyPoints };
  }

  private calculateSubtotal(items: { price: number; quantity: number }[]): number {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  private calculateDiscount(userType: string, subtotal: number): number {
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
    return Math.floor(total * LOYALTY_POINTS_PER_DOLLAR);
  }
}
```

**Key decisions:**
- Receives `items` with `price` already resolved (not productId)
- Receives `userType` directly (not userId)
- Returns everything in one result object
- No database access, no side effects

---

### Phase C: Full Refactored Code

```typescript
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

type OrderResult = 
  | { success: true; order: Order }
  | { success: false; error: string };

// ============ DATABASE ============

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

interface ValidationInput {
  user: User | undefined;
  items: { productId: string; quantity: number }[];
  products: Map<string, Product>;
}

class ValidationService {
  validate(input: ValidationInput): string | null {
    if (!input.user) {
      return "User not found";
    }

    if (!input.items || input.items.length === 0) {
      return "Order must have at least one item";
    }

    for (const item of input.items) {
      const product = input.products.get(item.productId);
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

const VIP_DISCOUNT_RATE = 0.2;
const REGULAR_DISCOUNT_RATE = 0.1;
const REGULAR_DISCOUNT_THRESHOLD = 100;
const TAX_RATE = 0.21;
const LOYALTY_POINTS_PER_DOLLAR = 0.1;

interface PricingInput {
  items: { price: number; quantity: number }[];
  userType: "vip" | "regular" | "basic";
}

interface PricingResult {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  loyaltyPoints: number;
}

class PricingService {
  calculate(input: PricingInput): PricingResult {
    const subtotal = this.calculateSubtotal(input.items);
    const discount = this.calculateDiscount(input.userType, subtotal);
    const taxableAmount = subtotal - discount;
    const tax = this.calculateTax(taxableAmount);
    const total = taxableAmount + tax;
    const loyaltyPoints = this.calculateLoyaltyPoints(total);

    return { subtotal, discount, tax, total, loyaltyPoints };
  }

  private calculateSubtotal(items: { price: number; quantity: number }[]): number {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  private calculateDiscount(userType: string, subtotal: number): number {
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
    return Math.floor(total * LOYALTY_POINTS_PER_DOLLAR);
  }
}

// ============ INVENTORY SERVICE ============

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

class PaymentService {
  charge(userId: string, amount: number): boolean {
    return callExternalPaymentAPI(amount, userId);
  }
}

// ============ INVOICE SERVICE ============

const INVOICE_DUE_DAYS = 30;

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
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + INVOICE_DUE_DAYS);
    return dueDate.toISOString();
  }
}

// ============ NOTIFICATION SERVICE ============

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

  sendCancellationNotification(email: string, orderId: string): void {
    sendEmail(email, `Order ${orderId} Cancelled`, "Your order has been cancelled.");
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

class LoyaltyService {
  constructor(private userRepository: UserRepository) {}

  addPoints(user: User, points: number): void {
    user.loyaltyPoints += points;
    this.userRepository.update(user);
  }
}

// ============ ORDER SERVICE (ORCHESTRATOR) ============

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

  createOrder(userId: string, items: { productId: string; quantity: number }[]): OrderResult {
    // 1. Fetch data
    const user = this.userRepository.findById(userId);
    const products = this.getProductsMap(items);

    // 2. Validate
    const validationError = this.validationService.validate({ user, items, products });
    if (validationError) {
      return { success: false, error: validationError };
    }

    // 3. Calculate pricing
    const pricingInput = this.buildPricingInput(items, products, user!.type);
    const pricing = this.pricingService.calculate(pricingInput);

    // 4. Process payment
    if (!this.paymentService.charge(userId, pricing.total)) {
      return { success: false, error: "Payment failed" };
    }

    // 5. Reserve inventory
    this.inventoryService.reserve(items);

    // 6. Create and save order
    const order = this.buildOrder(userId, items, products, pricing);
    this.orderRepository.save(order);

    // 7. Generate invoice
    const invoice = this.invoiceService.generate(order);

    // 8. Add loyalty points
    this.loyaltyService.addPoints(user!, pricing.loyaltyPoints);

    // 9. Send notifications
    this.notificationService.sendOrderConfirmation(user!.email, order);
    this.notificationService.sendInvoice(user!.email, invoice);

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
    this.notificationService.sendCancellationNotification(user.email, orderId);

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

  // ---------- PRIVATE HELPERS ----------

  private getProductsMap(items: { productId: string }[]): Map<string, Product> {
    const products = new Map<string, Product>();
    for (const item of items) {
      const product = this.productRepository.findById(item.productId);
      if (product) {
        products.set(item.productId, product);
      }
    }
    return products;
  }

  private buildPricingInput(
    items: { productId: string; quantity: number }[],
    products: Map<string, Product>,
    userType: User["type"]
  ): PricingInput {
    return {
      items: items.map(item => ({
        price: products.get(item.productId)!.price,
        quantity: item.quantity,
      })),
      userType,
    };
  }

  private buildOrder(
    userId: string,
    items: { productId: string; quantity: number }[],
    products: Map<string, Product>,
    pricing: PricingResult
  ): Order {
    return {
      id: `ORD-${Date.now()}`,
      userId,
      items: items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: products.get(item.productId)!.price,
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

// ============ USAGE ============

// Initialize all services
const userRepository = new UserRepository();
const productRepository = new ProductRepository();
const orderRepository = new OrderRepository();
const invoiceRepository = new InvoiceRepository();

const validationService = new ValidationService();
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

// Create an order
const result = orderService.createOrder("user-1", [
  { productId: "prod-1", quantity: 2 },
  { productId: "prod-2", quantity: 1 },
]);

console.log(result);
```

---

### Before vs After

```
┌──────────────────────────────────────────────────────────────────┐
│  BEFORE                          AFTER                           │
├──────────────────────────────────────────────────────────────────┤
│  1 class, 200+ lines       →    11 classes, 20-40 lines each    │
│  8 responsibilities        →    1 responsibility per class       │
│  Direct db access          →    Repositories abstract storage    │
│  Hard to test              →    Each service testable in isolation│
│  Change one thing,         →    Change one service,              │
│  break everything               others untouched                 │
└──────────────────────────────────────────────────────────────────┘
```

---

### Key Principles Applied

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  1. SRP: Each class has one reason to change                    │
│                                                                 │
│  2. Dependency Injection: Services receive their dependencies   │
│                                                                 │
│  3. Repository Pattern: Data access is abstracted               │
│                                                                 │
│  4. Orchestrator Pattern: OrderService coordinates but          │
│     doesn't implement business logic                            │
│                                                                 │
│  5. Data In, Data Out: Services receive data, not IDs           │
│     (PricingService gets prices, not productIds)                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

</details>

---

## Bonus Challenge

After completing:

1. How would you handle a failure in step 6 (save order) after payment succeeded?
2. What if `NotificationService` fails? Should it block the order?
3. How would you add a new discount type (e.g., promo codes)?
