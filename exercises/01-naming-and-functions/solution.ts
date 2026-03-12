// ============================================================
// EXERCISE 1: NAMING & FUNCTIONS - COMPLETE SOLUTION
// ============================================================

// ============ CONSTANTS ============

const VIP_DISCOUNT_RATE = 0.2;
const REGULAR_DISCOUNT_RATE = 0.1;
const REGULAR_DISCOUNT_THRESHOLD = 100;
const TAX_RATE = 1.21;
const PREMIUM_DISCOUNT_RATE = 0.95;
const ACTIVE_USER_STATUS = 1;

// ============ INTERFACES ============

interface User {
  id: string;
  email: string;
  status: number;
  type: "vip" | "regular" | "basic";
  premiumExpirationDate: string;
  isNotificationEnabled: boolean;
}

interface Item {
  price: number;
  quantity: number;
}

interface Order {
  id: string;
  userId: string;
  total: number;
  createdAt: string;
  status: string;
}

interface OrderResult {
  success: boolean;
  message?: string;
  orderId?: string;
  total?: number;
}

interface ProcessOrderParams {
  user: User;
  items: Item[];
  hasPremium: boolean;
  hasTax: boolean;
}

// ============ MOCKS ============

const db: { orders: Order[] } = {
  orders: [],
};

function sendMail(email: string, message: string): void {
  console.log(`[EMAIL] To: ${email} | Message: ${message}`);
}

// ============ VALIDATION ============

function isValidUser(user: User): boolean {
  return Boolean(user && user.email && user.status === ACTIVE_USER_STATUS);
}

function isCartEmpty(items: Item[]): boolean {
  return !items || items.length === 0;
}

function isPremiumExpired(premiumExpirationDate: string): boolean {
  const expirationDate = new Date(premiumExpirationDate);
  const today = new Date();
  return expirationDate < today;
}

// ============ CALCULATIONS ============

function calculateSubtotal(items: Item[]): number {
  return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
}

function calculateDiscount(userType: User["type"], subtotal: number): number {
  if (userType === "vip") return subtotal * VIP_DISCOUNT_RATE;
  if (userType === "regular" && subtotal > REGULAR_DISCOUNT_THRESHOLD) {
    return subtotal * REGULAR_DISCOUNT_RATE;
  }
  return 0;
}

function applyTax(amount: number): number {
  return amount * TAX_RATE;
}

function applyPremiumDiscount(amount: number): number {
  return amount * PREMIUM_DISCOUNT_RATE;
}

// ============ ORDER OPERATIONS ============

function generateOrderId(): string {
  return Math.random().toString(36).substr(2, 9);
}

function buildOrder(userId: string, total: number): Order {
  return {
    id: generateOrderId(),
    userId,
    total,
    createdAt: new Date().toISOString(),
    status: "pending",
  };
}

function saveOrder(order: Order): boolean {
  try {
    db.orders.push(order);
    return true;
  } catch {
    return false;
  }
}

// ============ NOTIFICATIONS ============

function sendOrderConfirmation(email: string, order: Order): void {
  const message = `Order ${order.id} created. Total: $${order.total.toFixed(2)}`;
  sendMail(email, message);
}

// ============ MAIN FUNCTION ============

function processOrder(params: ProcessOrderParams): OrderResult {
  const { user, items, hasPremium, hasTax } = params;

  if (!isValidUser(user)) {
    return { success: false, message: "Invalid user" };
  }

  if (isCartEmpty(items)) {
    return { success: false, message: "Cart is empty" };
  }

  const subtotal = calculateSubtotal(items);
  const discount = calculateDiscount(user.type, subtotal);
  let total = subtotal - discount;

  if (hasTax) {
    total = applyTax(total);
  }

  if (hasPremium) {
    if (isPremiumExpired(user.premiumExpirationDate)) {
      return { success: false, message: "Premium expired" };
    }
    total = applyPremiumDiscount(total);
  }

  const order = buildOrder(user.id, total);

  if (!saveOrder(order)) {
    return { success: false, message: "Failed to save order" };
  }

  if (user.isNotificationEnabled) {
    sendOrderConfirmation(user.email, order);
  }

  return { success: true, orderId: order.id, total };
}

// ============ TEST ============

const testUser: User = {
  id: "user-123",
  email: "test@example.com",
  status: 1,
  type: "vip",
  premiumExpirationDate: "2026-12-31",
  isNotificationEnabled: true,
};

const testItems: Item[] = [
  { price: 50, quantity: 2 },
  { price: 30, quantity: 1 },
];

const result = processOrder({
  user: testUser,
  items: testItems,
  hasPremium: true,
  hasTax: false,
});

console.log("Result:", result);
console.log("Orders in DB:", db.orders);

export {};
