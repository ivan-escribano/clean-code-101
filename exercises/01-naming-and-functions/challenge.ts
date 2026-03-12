// ============================================================
// EXERCISE 1: NAMING & FUNCTIONS - CHALLENGE
// ============================================================
// You just joined a new team. In your first PR review, you find
// this function in the codebase. The original developer says
// "it works fine in production."
//
// Your job: Make it clean.
//
// Tasks:
//   A) Identify every Clean Code violation (at least 12)
//   B) Rename everything (keep the same structure)
//   C) Split into small, focused functions with proper types
//
// Constraints:
//   - Each function does ONE thing
//   - No function longer than 10 lines
//   - No boolean parameters
//   - No `any` types
//   - No single-letter variable names
// ============================================================

const db: { orders: any[] } = { orders: [] };

function sendMail(email: string, message: string): void {
  console.log(`[EMAIL] To: ${email} | Message: ${message}`);
}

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
    st: "pending",
  };

  db.orders.push(ord);

  // notify
  if (u.notif === true) {
    sendMail(u.em, "Order " + ord.odId + " created. Total: $" + t.toFixed(2));
  }

  return { ok: true, orderId: ord.odId, total: t };
}

// ============ TEST ============

const testUser = {
  id: "user-123",
  em: "test@example.com",
  st: 1,
  type: "vip",
  prem: "2026-12-31",
  notif: true,
};

const testItems = [
  { p: 50, q: 2 },
  { p: 30, q: 1 },
];

console.log(proc(testUser, testItems, true, false));

export {};
