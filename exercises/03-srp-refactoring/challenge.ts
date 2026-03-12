// ============================================================
// EXERCISE 3: SRP + REFACTORING - CHALLENGE
// ============================================================
// You inherited a "God Class" from a developer who left the
// company. The OrderService class handles everything related
// to orders. It works, but every time someone needs to change
// something, they break something else.
//
// Your mission: Refactor it into clean, single-responsibility modules.
//
// Phase A: Identify all responsibilities (who asks for changes?)
// Phase B: Extract PricingService first
// Phase C: Extract all remaining services, keep OrderService as orchestrator
// ============================================================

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
  return true;
}

// ============ THE GOD CLASS ============

class OrderService {
  // ---------- VALIDATION ----------
  validateOrder(
    userId: string,
    items: { productId: string; quantity: number }[]
  ): string | null {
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

    return null;
  }

  // ---------- PRICING ----------
  calculateSubtotal(
    items: { productId: string; quantity: number }[]
  ): number {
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
      dueDate: new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000
      ).toISOString(),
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
  createOrder(
    userId: string,
    items: { productId: string; quantity: number }[]
  ): Order | { error: string } {
    const validationError = this.validateOrder(userId, items);
    if (validationError) {
      return { error: validationError };
    }

    const subtotal = this.calculateSubtotal(items);
    const discount = this.calculateDiscount(userId, subtotal);
    const taxableAmount = subtotal - discount;
    const tax = this.calculateTax(taxableAmount);
    const total = taxableAmount + tax;

    const paymentSuccess = this.processPayment(userId, total);
    if (!paymentSuccess) {
      return { error: "Payment failed" };
    }

    this.reserveStock(items);

    const order: Order = {
      id: `ORD-${Date.now()}`,
      userId,
      items: items.map((item) => ({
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

    this.saveOrder(order);

    const invoice = this.generateInvoice(order);

    const points = this.calculateLoyaltyPoints(total);
    this.addLoyaltyPoints(userId, points);

    this.sendOrderConfirmation(userId, order);
    this.sendInvoiceEmail(userId, invoice);

    return order;
  }

  cancelOrder(orderId: string): boolean {
    const order = this.getOrder(orderId);
    if (!order || order.status !== "confirmed") {
      return false;
    }

    this.restoreStock(order.items);
    this.updateOrderStatus(orderId, "cancelled");

    const user = db.users.get(order.userId)!;
    sendEmail(
      user.email,
      `Order ${orderId} Cancelled`,
      "Your order has been cancelled."
    );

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

// ============ TEST ============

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

const orderService = new OrderService();
const result = orderService.createOrder("user-1", [
  { productId: "prod-1", quantity: 1 },
  { productId: "prod-2", quantity: 2 },
]);

console.log(result);

export {};
