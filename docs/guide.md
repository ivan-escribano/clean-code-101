# CLEAN CODE — A Practical Guide

_For devs who want judgment, not definitions._

---

## What Is Clean Code?

Clean code is code that is easy to read, easy to understand, and easy to change. Not for the machine , the machine doesn't care. For the **next developer** who will read it. And that developer is often your future self.

The term was popularized by Robert C. Martin (Uncle Bob) in his book _Clean Code: A Handbook of Agile Software Craftsmanship_ (2008), but the ideas behind it come from decades of software engineering experience.

### Why Should You Care?

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  You spend ~10x more time READING code than WRITING it.    │
│                                                             │
│  If reading is hard → everything is hard:                   │
│  debugging, extending, reviewing, onboarding.               │
│                                                             │
│  Clean code is not about aesthetics.                        │
│  It's about reducing the cost of change.                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### What Clean Code Is NOT

- It's **not about following rules blindly**. Every principle has exceptions.
- It's **not about writing less code**. Sometimes more explicit code is cleaner.
- It's **not about perfection**. It's about making conscious trade-offs.
- It's **not only for senior devs**. The earlier you learn it, the faster you grow.

### The Core Idea

> _"Any fool can write code that a computer can understand. Good programmers write code that humans can understand."_
> — Martin Fowler

Clean code comes down to **empathy**: writing code with the reader in mind. Every name you choose, every function you split, every abstraction you create (or don't) is a decision that either helps or hurts the next person.

This guide covers 9 practical principles — with real examples, not academic theory. Each one answers the same question: **how do I write code that my team (and future me) will thank me for?**

---

## Table of Contents

1. [Names That Speak for Themselves](#chapter-1--names-that-speak-for-themselves)
2. [Functions: Small, Focused, Honest](#chapter-2--functions-small-focused-honest)
3. [The 3 Principles That Change Everything: KISS, DRY, YAGNI](#chapter-3--the-3-principles-that-change-everything-kiss-dry-yagni)
4. [Separation of Responsibilities (SRP + Structure)](#cha➔pter-4--separation-of-responsibilities-srp--structure)
5. [Comments: When Yes, When No, and Why Less Is More](#chapter-5--comments-when-yes-when-no-and-why-less-is-more)
6. [Error Handling Without Polluting Your Code](#chapter-6--error-handling-without-polluting-your-code)
7. [Code Smells: Detecting Problems Before They Explode](#chapter-7--code-smells-detecting-problems-before-they-explode)
8. [Refactoring: The Art of Improving Without Breaking](#chapter-8--refactoring-the-art-of-improving-without-breaking)
9. [Pragmatic Mindset: What Separates Good Devs from Great Devs](#chapter-9--pragmatic-mindset-what-separates-good-devs-from-great-devs)

---

## Chapter 1 · Names That Speak for Themselves

```
┌─────────────────────────────────────────┐
│           IS THE NAME GOOD?             │
│                                         │
│  Can it be understood WITHOUT           │
│  extra context?                         │
│         │                               │
│         ├── YES → Good name ✓           │
│         │                               │
│         └── NO → Does it need a         │
│                  comment?               │
│                    │                    │
│                    ├── YES → Bad name ✗ │
│                    └── NO → Review it   │
│                                         │
│  GOLDEN RULE:                           │
│  Variables → Nouns (what it IS)         │
│  Functions → Verbs (what it DOES)       │
│  Classes   → Entities (what it          │
│              REPRESENTS)                │
│  Booleans  → Questions (is/has/can)     │
└─────────────────────────────────────────┘
```

### 1. The name must reveal intent

If someone reads your variable and needs to go elsewhere to understand what it is, the name fails.

```js
// ✗ You need context to understand what it is
const d = 86400;
const list1 = users.filter((u) => u.s === 1);

// ✓ Self-explanatory
const SECONDS_IN_A_DAY = 86400;
const activeUsers = users.filter((user) => user.status === ACTIVE);
```

Think of this like a label on a kitchen jar. If it says "P", you don't know if it's pepper, paprika, or parsley. If it says "Smoked Paprika", you open the right jar on the first try.

### 2. Be consistent: one word per concept

If in one place you use `getUser`, in another `fetchClient`, and in another `retrieveAccount`, you're forcing the reader to wonder if they're different things or the same.

```js
// ✗ Three words for the same concept
getUser();
fetchClient();
retrieveAccount();

// ✓ One verb, one concept, throughout the project
getUser();
getClient();
getAccount();
```

Choose one verb per action and use it always. `get` for reading, `create` for creating, `update` for modifying, `delete` for deleting. This applies to the whole team, not just you.

### 3. Avoid noise, abbreviations, and redundant context

```js
// ✗ Noise: the type in the name
const userList = []; // "List" is noise, you can see it's an array
const nameString = "Ana"; // "String" is redundant

// ✓ Clean
const users = [];
const name = "Ana";

// ✗ Cryptic abbreviation
const accBal = getAccBal(usrId);

// ✓ Readable
const accountBalance = getAccountBalance(userId);

// ✗ Redundant context inside a class
class User {
  userName; // We're already inside User
  userEmail;
}

// ✓ The class already provides context
class User {
  name;
  email;
}
```

**Chapter 1 Summary:**

- If you need a comment to explain a name, the name is bad.
- Variables = nouns, functions = verbs, booleans = questions.
- One word per concept throughout the project. No exceptions.

---

## Chapter 2 · Functions: Small, Focused, Honest

```
┌──────────────────────────────────────────────┐
│          ANATOMY OF A GOOD FUNCTION          │
│                                              │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐ │
│  │  SMALL   │   │ ONE THING│   │  HONEST  │ │
│  │ ~5-20    │   │ One level│   │ Does what│ │
│  │ lines    │   │ of       │   │ its name │ │
│  │          │   │ abstrac- │   │ promises │ │
│  │          │   │ tion     │   │          │ │
│  └────┬─────┘   └────┬─────┘   └────┬─────┘ │
│       │              │              │        │
│       └──────────────┼──────────────┘        │
│                      ▼                       │
│            IF ANY FAILS →                    │
│            EXTRACT FUNCTION                  │
└──────────────────────────────────────────────┘
```

### 1. One function = one thing only

This is the most violated rule and the most important one. If you can describe what your function does with "it does X **and** does Y", that's already two functions.

```js
// ✗ Does three things: validates, saves, notifies
function processOrder(order) {
  if (!order.items || order.items.length === 0) {
    throw new Error("Order has no items");
  }
  if (!order.paymentMethod) {
    throw new Error("No payment method");
  }

  const total = order.items.reduce((sum, item) => sum + item.price, 0);
  order.total = total;
  order.status = "confirmed";
  database.save(order);

  emailService.send(order.userEmail, "Order confirmed!");
  analytics.track("order_placed", { total });
}

// ✓ Each function does ONE thing
function processOrder(order) {
  validateOrder(order);
  const confirmedOrder = confirmOrder(order);
  saveOrder(confirmedOrder);
  notifyOrderPlaced(confirmedOrder);
}

function validateOrder(order) {
  if (!order.items?.length) throw new Error("Order has no items");
  if (!order.paymentMethod) throw new Error("No payment method");
}

function confirmOrder(order) {
  const total = order.items.reduce((sum, item) => sum + item.price, 0);
  return { ...order, total, status: "confirmed" };
}

function saveOrder(order) {
  database.save(order);
}

function notifyOrderPlaced(order) {
  emailService.send(order.userEmail, "Order confirmed!");
  analytics.track("order_placed", { total: order.total });
}
```

Read the refactored version: `processOrder` now reads like a table of contents. You don't need to read the details to understand the flow. That's code that tells a story.

### 2. Arguments: the fewer, the better

```
┌────────────────────────────────────────┐
│  NUMBER OF ARGUMENTS → COMPLEXITY      │
│                                        │
│  0 args (niladic)   → Ideal            │
│  1 arg  (monadic)   → Good             │
│  2 args (dyadic)    → Acceptable       │
│  3 args (triadic)   → Justify it       │
│  4+ args            → Refactor         │
└────────────────────────────────────────┘
```

```js
// ✗ Too many args: hard to remember the order
function createUser(name, email, age, role, department, isActive) { ... }

// ✓ Group into an object when 3+
function createUser({ name, email, age, role, department, isActive }) { ... }

// Now when calling it's readable:
createUser({
  name: "Ana",
  email: "ana@mail.com",
  role: "admin",
  age: 30,
  department: "engineering",
  isActive: true
})
```

### 3. Don't use flags (booleans as parameters)

A flag says "this function does two things and the boolean decides which one". That violates rule #1.

```js
// ✗ What does "true" mean here? You have to read the function
renderPage(true);

// Inside: does DIFFERENT things based on the flag
function renderPage(isAdmin) {
  if (isAdmin) {
    // 30 lines of admin render...
  } else {
    // 30 lines of user render...
  }
}

// ✓ Two honest functions
renderAdminPage();
renderUserPage();
```

Think of a light switch that depending on how you press it either turns on the light or opens the garage door. Nobody wants a switch like that. Each switch, one function.

**Chapter 2 Summary:**

- If you describe your function with "and", split it.
- Maximum 2-3 arguments. If you need more, use an object.
- Zero flags. If a boolean changes behavior, those are two functions.

---

## Chapter 3 · The 3 Principles That Change Everything: KISS, DRY, YAGNI

```
┌─────────────────────────────────────────────────┐
│                                                 │
│   KISS ←──── Is it simple? ────→ Don't         │
│                                  complicate    │
│                                                 │
│   DRY  ←──── Is it repeated? ──→ Extract logic │
│                                                 │
│   YAGNI ←─── Do you need it TODAY? → Don't     │
│                                       build it │
│                                                 │
│   ⚠️  WARNING: All three have LIMITS           │
│                                                 │
│   Forced KISS  → Primitive code without design │
│   Forced DRY   → Premature abstractions        │
│   Forced YAGNI → Code impossible to extend     │
│                                                 │
│   BALANCE > DOGMA                              │
└─────────────────────────────────────────────────┘
```

### 1. KISS — Keep It Stupid Simple

The simplest solution that works is almost always the best. The problem isn't writing complex code out of necessity, but out of ego or anticipating problems that don't exist.

```js
// ✗ "Elegant" but unnecessarily complex
const isAdult = (age) => (age >= 18 ? true : false);

// ✓ KISS: the comparison IS already a boolean
const isAdult = (age) => age >= 18;

// ✗ Over-engineering: Strategy pattern for 2 options
class DiscountStrategyFactory {
  static create(type) {
    const strategies = {
      vip: new VipDiscountStrategy(),
      regular: new RegularDiscountStrategy(),
    };
    return strategies[type];
  }
}

// ✓ KISS: if there are only 2 cases, an if is clearer
function getDiscount(userType) {
  if (userType === "vip") return 0.2;
  return 0;
}
```

Analogy: if you need to hang a picture, use a nail and a hammer. Don't design a modular rail system with automatic leveling.

### 2. DRY — Don't Repeat Yourself (but with nuance)

DRY does NOT mean "never repeat a line of code". It means don't repeat **business logic**. If two pieces of code look similar but change for different reasons, they are NOT real duplication.

```js
// ✗ Real duplication: the same logic in two places
function calculateUserTax(income) {
  return income * 0.21;
}

function calculateBusinessTax(income) {
  return income * 0.21; // Same logic, same rate
}

// ✓ Extract the shared logic
function calculateTax(income, rate = 0.21) {
  return income * rate;
}

// ⚠️ BUT BEWARE — This is NOT real duplication:
// User validation in registration
function validateRegistration(data) {
  if (!data.email) throw new Error("Email required");
  if (!data.password) throw new Error("Password required");
}

// User validation in login
function validateLogin(data) {
  if (!data.email) throw new Error("Email required");
  if (!data.password) throw new Error("Password required");
}

// They look the same, but CHANGE FOR DIFFERENT REASONS.
// Registration will add validation for name, age, etc.
// Login will remain just email + password.
// Forcing DRY here creates a fragile abstraction.
```

### 3. YAGNI — You Ain't Gonna Need It

Don't build functionality that "you might need someday". 80% of those features are never used, and the 20% that are used are needed differently than you imagined.

```js
// ✗ YAGNI: the client asked to export to PDF, you do this
class ExportService {
  exportToPDF(data) { ... }
  exportToCSV(data) { ... }      // "Just in case"
  exportToExcel(data) { ... }    // "They'll probably ask"
  exportToXML(data) { ... }      // "It doesn't cost anything"
}

// ✓ Do ONLY what's needed TODAY
class ExportService {
  exportToPDF(data) { ... }
}
// When they ask for CSV, you add it. Not before.
```

Analogy: don't buy a car with a trailer "in case you need to move someday". Rent the trailer the day you move.

**Chapter 3 Summary:**

- KISS: the simplest solution that works correctly. No ego.
- DRY: don't repeat business logic. But similar code ≠ duplicated code.
- YAGNI: build for today. The future is solved when it arrives.

---

## Chapter 4 · Separation of Responsibilities (SRP + Structure)

```
┌──────────────────────────────────────────────┐
│     SINGLE RESPONSIBILITY PRINCIPLE          │
│                                              │
│  It's NOT: "a class does only one thing"     │
│  It IS: "a class has ONE reason to change"   │
│                                              │
│  Key question:                               │
│  "Who would ask to change this code?"        │
│                                              │
│  If the answer has MORE THAN ONE ACTOR →     │
│  there's more than one responsibility        │
│                                              │
│  ┌──────────┐    ┌──────────┐               │
│  │ Employee │    │ Employee │               │
│  │          │    │  ├─ name │               │
│  │ •calcPay │    │  └─ role │               │
│  │ •saveDB  │ →  ├──────────┤               │
│  │ •genReport    │ PayCalc  │               │
│  │          │    ├──────────┤               │
│  └──────────┘    │ EmpRepo  │               │
│   ✗ 3 reasons    ├──────────┤               │
│     to change    │ ReportGen│               │
│                  └──────────┘               │
│                   ✓ 1 reason each           │
└──────────────────────────────────────────────┘
```

### 1. The question that clarifies everything

Don't think "how many things does it do?" but rather "who would ask to change this code?". If HR would ask to change the payroll calculation and the DBA would ask to change how it's saved to the database, those are two responsibilities in the same class.

```js
// ✗ Three different actors would request changes here
class Employee {
  calculatePay()    { /* Accounting asks for changes here */ }
  saveToDatabase()  { /* The DBA asks for changes here */ }
  generateReport()  { /* HR asks for changes here */ }
}

// ✓ Each class has a single "owner" of changes
class Employee {
  constructor(name, role, salary) { ... }
}

class PayrollCalculator {
  calculatePay(employee) { ... }  // Accounting
}

class EmployeeRepository {
  save(employee) { ... }  // DBA
}

class EmployeeReportGenerator {
  generate(employee) { ... }  // HR
}
```

### 2. High cohesion, low coupling

These two concepts go hand in hand and are the foundation of good architecture.

```
┌──────────────────────────────────────────┐
│                                          │
│  COHESION = What belongs together,       │
│             stays together               │
│  (Within a module)                       │
│                                          │
│  High cohesion ✓                         │
│  → All functions in a class are          │
│    related to each other                 │
│                                          │
│  COUPLING = What is independent,         │
│  should be independent                   │
│  (Between modules)                       │
│                                          │
│  Low coupling ✓                          │
│  → Changing module A doesn't break B     │
│                                          │
│  GOAL:                                   │
│  ┌────────┐      ┌────────┐             │
│  │ ModA   │ ──── │ ModB   │             │
│  │ high   │ few  │ high   │             │
│  │cohesion│connec│cohesion│             │
│  └────────┘      └────────┘             │
└──────────────────────────────────────────┘
```

```js
// ✗ Low cohesion: UserService does everything
class UserService {
  createUser() { ... }
  sendEmail() { ... }        // What does this have to do with User?
  generateInvoice() { ... }  // This is billing
  logActivity() { ... }      // This is auditing
}

// ✓ High cohesion: each service has its domain
class UserService {
  create(userData) { ... }
  update(userId, data) { ... }
  deactivate(userId) { ... }
}

class EmailService {
  send(to, template, data) { ... }
}

class InvoiceService {
  generate(order) { ... }
}
```

### 3. When NOT to split (over-engineering)

SRP doesn't mean creating 47 classes with 3 lines each. If the logic is simple, cohesive, and changes for the same reason, keep it together.

```js
// ✗ Over-engineering: splitting for the sake of splitting
class NameValidator {
  validate(name) {
    return name.length > 0;
  }
}
class EmailValidator {
  validate(email) {
    return email.includes("@");
  }
}
class AgeValidator {
  validate(age) {
    return age >= 18;
  }
}

// ✓ If everything changes together and is simple, keep it together
class UserValidator {
  validate(user) {
    return user.name.length > 0 && user.email.includes("@") && user.age >= 18;
  }
}
// When validation grows and each field needs
// complex rules, THEN you split. Not before.
```

**Chapter 4 Summary:**

- SRP = one reason to change, one actor requesting the change.
- High cohesion within the module, low coupling between modules.
- Don't split for the sake of splitting. Split when there are real independent reasons for change.

---

## Chapter 5 · Comments: When Yes, When No, and Why Less Is More

```
┌───────────────────────────────────────────────┐
│            DECISION ON COMMENTS               │
│                                               │
│  Does the code explain itself?                │
│         │                                     │
│         ├── YES → DON'T comment (it's noise)  │
│         │                                     │
│         └── NO → Can you rename/refactor      │
│                  so it's understood?          │
│                   │                           │
│                   ├── YES → Refactor          │
│                   │        (don't comment)    │
│                   │                           │
│                   └── NO → Comment the WHY    │
│                            (never the WHAT)   │
│                                               │
│  GOOD: why, business context, TODO            │
│  BAD:  what the code does, changelog,         │
│        commented code, obvious statements     │
└───────────────────────────────────────────────┘
```

### 1. The best comment is the one you don't need

```js
// ✗ The comment repeats what the code already says
// Increment the counter by 1
counter += 1;

// Get the list of active users
const activeUsers = users.filter((u) => u.isActive);

// ✓ The code is already clear. No comment needed.
counter += 1;
const activeUsers = users.filter((u) => u.isActive);
```

If you feel the need to comment, first ask yourself: can I rename something so the comment is unnecessary?

```js
// ✗ Comment explaining obscure logic
// Check if the user can access the premium resource
if (u.role === 2 && u.sub !== null && daysDiff(u.sub.end, now) > 0)

// ✓ Refactor: the code explains itself
if (user.hasPremiumAccess())
```

### 2. Comment the WHY, never the WHAT

```js
// ✓ GOOD — Explain decisions or non-obvious context

// We use retry with exponential backoff because the payment API
// returns 503 intermittently under high load (ticket INFRA-2341)
await retryWithBackoff(() => paymentAPI.charge(order));

// The date format is DD/MM/YYYY because the issuing bank
// only accepts this format in their legacy API
const formattedDate = format(date, "DD/MM/YYYY");

// TODO: Migrate to WebSockets when the infra team
// deploys the new API gateway (Q2 2026)
pollForUpdates(orderId);
```

### 3. Toxic comments: delete them without mercy

```js
// ✗ COMMENTED CODE — Delete it. Git remembers it for you.
// function oldCalculation(x) {
//   return x * 1.5 + TAX_RATE
// }

// ✗ JOURNAL COMMENTS — That's Git's job, not yours
// 2024-01-15: Added tax calculation
// 2024-02-03: Fixed rounding bug
// 2024-03-21: Changed rate for new law

// ✗ OBVIOUS STATEMENTS
// Constructor
constructor() { ... }

// ✗ LIARS — The worst type. The code changed but
// the comment didn't. Now the comment confuses you
// more than if it didn't exist.
// Returns the price without taxes  ← LIE
function getPrice(product) {
  return product.price * 1.21  // ← Includes taxes
}
```

An outdated comment is worse than no comment at all. Like an "exit" sign pointing to a wall.

**Chapter 5 Summary:**

- If you can rename or refactor to eliminate the comment, do it.
- Comment the WHY (decisions, business context, external limitations).
- Commented code and obvious comments are noise. Delete them.

---

## Chapter 6 · Error Handling Without Polluting Your Code

```
┌──────────────────────────────────────────────┐
│         ERROR HANDLING HIERARCHY             │
│                                              │
│  1. PREVENT                                  │
│     Validate inputs at the beginning         │
│     │                                        │
│  2. FAIL FAST                                │
│     If something's wrong, fail immediately   │
│     │                                        │
│  3. FAIL WITH CONTEXT                        │
│     The error says WHAT failed and WHY       │
│     │                                        │
│  4. HANDLE AT THE RIGHT LEVEL                │
│     Don't catch what you can't fix           │
│                                              │
│  ┌────────┐  ┌────────┐  ┌────────┐         │
│  │ NEVER  │  │ NEVER  │  │ NEVER  │         │
│  │ return │  │ swallow│  │ catch  │         │
│  │ null   │  │ errors │  │ generic│         │
│  └────────┘  └────────┘  └────────┘         │
└──────────────────────────────────────────────┘
```

### 1. Don't return null, don't swallow errors

Returning `null` forces EVERYONE who uses your function to check `if (result !== null)` on every call. It's a time bomb.

```js
// ✗ Returning null: forces cascading checks
function findUser(id) {
  const user = database.find(id);
  if (!user) return null; // Bomb activated
}

// Whoever uses it HAS to do this every time:
const user = findUser(123);
if (user !== null) {
  // What if someone forgets?
  const plan = user.getPlan();
  if (plan !== null) {
    // Check after check...
    // ...
  }
}

// ✓ Option A: Throw exception if it's an exceptional case
function findUser(id) {
  const user = database.find(id);
  if (!user) throw new UserNotFoundError(`User ${id} not found`);
  return user;
}

// ✓ Option B: Return default value if it's expected
function findUsers(filter) {
  const users = database.query(filter);
  return users ?? []; // Empty array, never null
}
```

Swallowing errors is equally dangerous:

```js
// ✗ Swallowing the error: silences a real problem
try {
  processPayment(order);
} catch (e) {
  // silence...
}

// ✓ Handle or propagate, but NEVER silence
try {
  processPayment(order);
} catch (error) {
  logger.error("Payment failed", { orderId: order.id, error });
  throw new PaymentProcessingError("Payment failed", { cause: error });
}
```

### 2. Errors with context: let the message tell the story

```js
// ✗ Useless error: says nothing
throw new Error("Something went wrong");
throw new Error("Invalid input");

// ✓ Useful error: says what, where, and why
throw new Error(
  `Failed to create order for user ${userId}: ` +
    `payment method ${paymentMethod} is expired (exp: ${expDate})`,
);

// ✓ Typed errors to handle them differently
class ValidationError extends Error {
  constructor(field, message) {
    super(`Validation failed on "${field}": ${message}`);
    this.field = field;
  }
}

class NotFoundError extends Error {
  constructor(entity, id) {
    super(`${entity} with id ${id} not found`);
    this.entity = entity;
    this.id = id;
  }
}
```

### 3. Separate error flow from business flow

```js
// ✗ try-catch wrapping EVERYTHING: the business flow
// gets lost among error handling
function processOrder(order) {
  try {
    const validated = validateOrder(order);
    try {
      const priced = calculateTotal(validated);
      try {
        saveOrder(priced);
        try {
          sendConfirmation(priced);
        } catch (e) {
          logger.error("Email failed", e);
        }
      } catch (e) {
        logger.error("Save failed", e);
        throw e;
      }
    } catch (e) {
      logger.error("Pricing failed", e);
      throw e;
    }
  } catch (e) {
    logger.error("Validation failed", e);
    throw e;
  }
}

// ✓ A single try-catch. Clean flow.
function processOrder(order) {
  const validated = validateOrder(order); // Throws if fails
  const priced = calculateTotal(validated); // Throws if fails
  saveOrder(priced); // Throws if fails
  sendConfirmation(priced); // Throws if fails
}

// Error handling lives OUTSIDE, at the level that knows
// what to do with them (controller, middleware, etc.)
```

Think of it like an assembly line. Operators do their work. If something goes wrong, the defective piece goes to the quality control section, it's not fixed on the assembly line itself.

**Chapter 6 Summary:**

- Never return null. Throw an exception or return a default value.
- Errors should say what failed, where, and why.
- Business flow and error handling live in separate places.

---

## Chapter 7 · Code Smells: Detecting Problems Before They Explode

```
┌──────────────────────────────────────────────────┐
│              THE 3 LETHAL CODE SMELLS            │
│                                                  │
│  ┌─────────────┐ ┌─────────────┐ ┌────────────┐ │
│  │  BLOATERS   │ │  COUPLERS   │ │DISPENSABLES│ │
│  │             │ │             │ │            │ │
│  │ •Giant      │ │ •Feature    │ │ •Dead      │ │
│  │  function   │ │  Envy       │ │  code      │ │
│  │ •God Class  │ │ •Message    │ │ •Redundant │ │
│  │ •Huge       │ │  Chains     │ │  comments  │ │
│  │  param list │ │ •Inapprop-  │ │ •Dupli-    │ │
│  │             │ │  riate      │ │  cation    │ │
│  │             │ │  Intimacy   │ │            │ │
│  └──────┬──────┘ └──────┬──────┘ └─────┬──────┘ │
│         │               │              │         │
│         └───────────────┼──────────────┘         │
│                         ▼                        │
│          Signal: something needs REFACTORING     │
└──────────────────────────────────────────────────┘
```

### 1. Bloaters — When things grow out of control

These are the easiest smells to detect: something is too big.

```js
// SMELL: Giant function (Long Method)
// If you need to scroll to see the whole function → smell
// If it has more than 20 lines → suspect
// If it has more than 3 levels of indentation → red alert

// SMELL: Huge parameter list
// ✗
function createEvent(title, date, location, organizer,
  maxAttendees, isPublic, category, tags, description) { ... }

// ✓ Group into an object
function createEvent(eventConfig) { ... }

// SMELL: God Class
// A class that knows everything and does everything.
// Signal: has 500+ lines, or 10+ public methods
// that belong to different domains.
```

### 2. Couplers — When modules know too much about each other

```js
// SMELL: Feature Envy
// A function that uses more data from ANOTHER class than its own
// ✗
class OrderPrinter {
  print(order) {
    // Accesses everything from order and its internals
    const tax = order.items.reduce((s, i) => s + i.price, 0) * order.taxRate;
    const shipping = order.address.country === "US" ? 5 : 15;
    const total = tax + shipping - order.discount.amount;
    // ... 30 more lines accessing order.*
  }
}

// ✓ The calculation logic belongs to Order
class Order {
  getTotal() {
    return this.calculateTax() + this.getShipping() - this.getDiscount();
  }
}

class OrderPrinter {
  print(order) {
    const total = order.getTotal(); // Ask, don't calculate
    // Only worry about PRINTING
  }
}

// SMELL: Message Chains
// ✗ You navigate inside other objects' structure
user.getCompany().getDepartment().getManager().getEmail();

// ✓ Law of Demeter: talk only to your immediate friends
user.getManagerEmail();
```

The Law of Demeter is like ordering something at a restaurant. You tell the waiter what you want, you don't go to the kitchen to get the ingredients yourself.

### 3. Dispensables — What's extra gets in the way

```js
// SMELL: Dead code
// Functions nobody calls, unused imports, variables
// that are assigned but never read.
// DELETE IT. Git remembers. You shouldn't maintain it.

// SMELL: Speculative Generality
// ✗ Interfaces, abstract classes and parameters "just in case"
class AbstractDataProcessorFactory {
  // Only has ONE implementation...
  // Created "in case there are more someday"
}

// ✓ Don't abstract until you have 2+ real implementations

// SMELL: Duplication
// If you change something in one place and HAVE to change it
// in another identical place → real duplication → extract
```

**Chapter 7 Summary:**

- Bloaters: if it's big, it probably does too much. Split it.
- Couplers: if a module knows too much about another, the design fails.
- Dispensables: dead code and premature abstraction are noise. Delete.

---

## Chapter 8 · Refactoring: The Art of Improving Without Breaking

```
┌────────────────────────────────────────────────┐
│           SAFE REFACTORING FLOW                │
│                                                │
│  1. Are there tests? ── NO → Write tests FIRST│
│        │                                       │
│       YES                                      │
│        │                                       │
│  2. Identify the smell                         │
│        │                                       │
│  3. Apply ONE small technique                  │
│        │                                       │
│  4. Run tests → Do they pass?                  │
│        │                    │                  │
│       YES                   NO                 │
│        │                    │                  │
│  5. Commit              Revert                 │
│        │                                       │
│  6. Repeat from step 2                         │
│                                                │
│  BOY SCOUT RULE:                               │
│  "Leave the code better than you found it"    │
│  Doesn't mean rewrite. Means improve           │
│  ONE thing each time you touch it.             │
└────────────────────────────────────────────────┘
```

### 1. The 3 techniques that cover 80% of cases

**Extract Method** — The most used. You take a piece of code out into its own function with a descriptive name.

```js
// BEFORE
function printInvoice(invoice) {
  // ... 15 lines calculating totals ...
  const subtotal = invoice.items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = subtotal * 0.21;
  const total = subtotal + tax;

  // ... 15 lines formatting ...
  let output = `Invoice #${invoice.id}\n`;
  output += `Date: ${formatDate(invoice.date)}\n`;
  invoice.items.forEach((item) => {
    output += `  ${item.name}: ${item.price} x ${item.qty}\n`;
  });
  output += `Total: ${total}`;

  console.log(output);
}

// AFTER: Extract Method
function printInvoice(invoice) {
  const total = calculateInvoiceTotal(invoice);
  const output = formatInvoice(invoice, total);
  console.log(output);
}

function calculateInvoiceTotal(invoice) {
  const subtotal = invoice.items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = subtotal * 0.21;
  return subtotal + tax;
}

function formatInvoice(invoice, total) {
  let output = `Invoice #${invoice.id}\n`;
  output += `Date: ${formatDate(invoice.date)}\n`;
  invoice.items.forEach((item) => {
    output += `  ${item.name}: ${item.price} x ${item.qty}\n`;
  });
  output += `Total: ${total}`;
  return output;
}
```

**Simplify Conditionals** — Reduces nesting and clarifies logic.

```js
// BEFORE: Deep nesting
function getPaymentStatus(order) {
  if (order) {
    if (order.payment) {
      if (order.payment.isCompleted) {
        return "paid";
      } else {
        if (order.payment.isRefunded) {
          return "refunded";
        } else {
          return "pending";
        }
      }
    } else {
      return "no_payment";
    }
  } else {
    return "no_order";
  }
}

// AFTER: Early returns (Guard Clauses)
function getPaymentStatus(order) {
  if (!order) return "no_order";
  if (!order.payment) return "no_payment";
  if (order.payment.isRefunded) return "refunded";
  if (order.payment.isCompleted) return "paid";
  return "pending";
}
```

**Rename** — The most underrated. Renaming a variable or function can make an entire function go from confusing to crystal clear. Don't underestimate the power of a good name. You don't need to change logic, just the name.

### 2. When to refactor

```
┌──────────────────────────────────────┐
│  REFACTOR WHEN:                      │
│                                      │
│  • You're about to add a feature and │
│    the current code makes it hard    │
│                                      │
│  • You just fixed a bug and see      │
│    that the structure caused it      │
│                                      │
│  • In code review you detect a smell │
│                                      │
│  DON'T REFACTOR WHEN:                │
│                                      │
│  • There are no tests (tests first)  │
│  • There's a critical deadline       │
│  • The code will be replaced         │
│  • "Just because" without a concrete │
│    smell                             │
└──────────────────────────────────────┘
```

### 3. Refactoring ≠ rewriting

```
  REFACTORING                    REWRITING
  ───────────                    ─────────
  Small changes                  Start from scratch
  Tests always pass              Tests break
  Minutes / hours                Days / weeks
  Low risk                       High risk
  Continuous                     One-time event
  Incremental improvement        Total replacement
```

Refactoring is like reorganizing a kitchen. You move things around to make cooking more comfortable, but you don't tear down the kitchen and build a new one.

**Chapter 8 Summary:**

- Extract Method, Guard Clauses, and Rename cover 80% of improvements.
- Always with tests. Without tests, refactoring is playing Russian roulette.
- Boy Scout: one small improvement each time you touch code. Compound effect.

---

## Chapter 9 · Pragmatic Mindset: What Separates Good Devs from Great Devs

```
┌──────────────────────────────────────────────────┐
│          PRAGMATIC DEVELOPER PRINCIPLES          │
│                                                  │
│  ┌──────────────────────────────────────────┐    │
│  │  "Don't live with broken windows"        │    │
│  │                                          │    │
│  │  A hack here, a TODO there... soon       │    │
│  │  the whole team assumes "that's how      │    │
│  │  it's done"                              │    │
│  └──────────────────────────────────────────┘    │
│                    │                             │
│  ┌──────────────────────────────────────────┐    │
│  │  "Orthogonality"                         │    │
│  │                                          │    │
│  │  Changing A should not break B.          │    │
│  │  If it does, they're coupled.            │    │
│  └──────────────────────────────────────────┘    │
│                    │                             │
│  ┌──────────────────────────────────────────┐    │
│  │  "Testing is not about finding bugs"     │    │
│  │                                          │    │
│  │  A test is the FIRST USER of your        │    │
│  │  code. It gives you feedback about       │    │
│  │  the design.                             │    │
│  └──────────────────────────────────────────┘    │
└──────────────────────────────────────────────────┘
```

### 1. Don't live with broken windows

This comes from the broken windows theory in urbanism: a building with one broken window that nobody fixes soon has all its windows broken. The same happens with code.

```
  FIRST week:   "It's just a temporary hack"

  SECOND month: "There was already a hack here,
                 one more won't hurt"

  SIXTH month:  "This code is a disaster,
                 but it can't be fixed anymore"

  YEAR:         "We need to rewrite everything"
```

The rule is simple: when you see a problem, fix it now or create a specific ticket with a date. "I'll fix it later" is not a plan, it's the origin of all technical debt.

### 2. Orthogonality: changing A shouldn't break B

Two components are orthogonal if you can change one without affecting the other. It's the ultimate goal of good design.

```js
// ✗ Not orthogonal: the UI component knows the API and DB
function UserProfile({ userId }) {
  const response = await fetch(`/api/users/${userId}`)
  const user = await response.json()

  // Knows the exact structure of the API response
  return <div>{user.data.attributes.name}</div>
}

// ✓ Orthogonal: each layer does its thing
// API layer
function fetchUser(userId) {
  const response = await fetch(`/api/users/${userId}`)
  return response.json()
}

// Transformation layer
function mapUserResponse(apiResponse) {
  return { name: apiResponse.data.attributes.name }
}

// UI layer: only knows about {name}
function UserProfile({ user }) {
  return <div>{user.name}</div>
}

// If the API changes its structure, you only touch mapUserResponse.
// The UI component doesn't even know.
```

Think of it like controls on an audio console. Each knob controls one thing. If turning up the volume also changed the treble balance, it would be a disaster. Each knob, independent.

### 3. Testing as a design tool

The most counterintuitive tip from The Pragmatic Programmer: tests are not for finding bugs. They're for forcing you to write better code.

```
┌──────────────────────────────────────────┐
│  If your code is HARD TO TEST:           │
│                                          │
│  • It has too many dependencies          │
│  • The functions do too many things      │
│  • The modules are too coupled           │
│  • The public interface is confusing     │
│                                          │
│  The solution? It's NOT to make more     │
│  complicated tests. It's to IMPROVE      │
│  THE CODE so it's easy to test.          │
│                                          │
│  TESTABLE CODE = WELL-DESIGNED CODE      │
└──────────────────────────────────────────┘
```

```js
// ✗ Hard to test: depends on everything
function processOrder(orderId) {
  const order = database.orders.find(orderId); // Real DB
  const user = database.users.find(order.userId); // Real DB
  const result = paymentGateway.charge(user, order); // External API
  emailService.send(user.email, "Order placed"); // Real email
  return result;
}

// ✓ Easy to test: inject dependencies
function processOrder(orderId, { orderRepo, userRepo, payment, email }) {
  const order = orderRepo.find(orderId);
  const user = userRepo.find(order.userId);
  const result = payment.charge(user, order);
  email.send(user.email, "Order placed");
  return result;
}

// In tests: pass simple mocks
// In production: pass real implementations
```

If you design thinking "how would I test this?", you automatically end up with smaller functions, less coupling, and clearer interfaces.

**Chapter 9 Summary:**

- Broken windows: fix or log. "I'll do it later" is technical debt.
- Orthogonality: if changing A breaks B, they're coupled. Decouple.
- Difficult tests = poorly designed code. The test is your first user.

---

## Closing: The 9 Rules That Summarize Everything

```
┌──────────────────────────────────────────────────┐
│                                                  │
│  1. Name as if the next reader is you            │
│     in 6 months at 3 AM.                         │
│                                                  │
│  2. One function, one thing. If you say "and",   │
│     split it.                                    │
│                                                  │
│  3. Simple > Complex > Complicated.              │
│                                                  │
│  4. Don't repeat business logic. But similar     │
│     code ≠ duplicated code.                      │
│                                                  │
│  5. Build what you need today.                   │
│     The future is solved when it arrives.        │
│                                                  │
│  6. Comment the why, never the what.             │
│                                                  │
│  7. Errors are first-class citizens.             │
│     Give them context and their own place.       │
│                                                  │
│  8. Refactor small, with tests,                  │
│     every time you touch code.                   │
│                                                  │
│  9. If it's hard to test, it's hard to           │
│     maintain. Improve the design, not the test.  │
│                                                  │
└──────────────────────────────────────────────────┘
```

---

_Based on principles from Clean Code (Robert C. Martin), The Pragmatic Programmer (Hunt & Thomas), and industry best practices._
