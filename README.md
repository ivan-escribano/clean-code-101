# CLEAN CODE — ESSENTIALS

## How to Execute Exercises

### Prerequisites
```bash
# Install dependencies
npm install
```

### Running Exercises
```bash
# Run a specific exercise solution
npm start exercises/exercise-01-solution.ts
npm start exercises/exercise-02-solution.ts
npm start exercises/exercise-03-solution.ts
npm start exercises/exercise-04-solution.ts
npm start exercises/exercise-05-solution.ts

# Or use dev mode with auto-reload
npm run dev exercises/exercise-01-solution.ts
```

### Exercise Documentation
Each exercise has its corresponding documentation in the `docs/` folder:
- `docs/exercise-01-naming-functions.md`
- `docs/exercise-02-kiss-dry-yagni.md`
- `docs/exercise-03-srp-refactoring.md`
- `docs/exercise-04-error-handling.md`
- `docs/exercise-05-code-smells.md`

---

## 1 · Names That Speak

```
┌─────────────────────────────────────┐
│         NAMING RULES                │
│                                     │
│  Variables → Nouns (what it IS)     │
│  Functions → Verbs (what it DOES)   │
│  Booleans  → Questions (is/has/can) │
│                                     │
│  ┌─────────────────────────────┐    │
│  │ If it needs a comment to    │    │
│  │ be understood → BAD NAME    │    │
│  └─────────────────────────────┘    │
│                                     │
│  ✗ d = 86400                        │
│  ✓ SECONDS_IN_A_DAY = 86400         │
│                                     │
│  ✗ list1, temp, data, info          │
│  ✓ activeUsers, pendingOrders       │
└─────────────────────────────────────┘
```

**3 Rules:**

1. Reveal intent — no mental translation needed
2. One word per concept across the entire project
3. No abbreviations, no noise (`userList` → `users`)

---

## 2 · Functions: Small & Focused

```
┌─────────────────────────────────────┐
│     THE FUNCTION TEST               │
│                                     │
│  Can you describe it with "AND"?    │
│         │                           │
│         ├── YES → Split it          │
│         └── NO  → It's fine         │
│                                     │
│  ┌─────────────────────────────┐    │
│  │  IDEAL FUNCTION             │    │
│  │  • 5-20 lines               │    │
│  │  • 0-2 arguments            │    │
│  │  • Zero boolean flags       │    │
│  │  • Does ONE thing           │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
```

**3 Rules:**

1. One function = one responsibility
2. 3+ arguments → use an object
3. Boolean parameter = two functions hiding as one

---

## 3 · KISS, DRY, YAGNI

```
┌──────────────────────────────────────────┐
│                                          │
│  KISS → Simplest solution that works     │
│         Don't over-engineer              │
│                                          │
│  DRY  → Don't repeat BUSINESS LOGIC      │
│         (similar code ≠ duplication)     │
│                                          │
│  YAGNI → Build only what you need TODAY  │
│          Future features = future work   │
│                                          │
│  ⚠️ BALANCE > DOGMA                      │
│                                          │
│  Forced KISS  → No design at all         │
│  Forced DRY   → Premature abstractions   │
│  Forced YAGNI → Impossible to extend     │
└──────────────────────────────────────────┘
```

**Key insight:** Two pieces of code that look the same but change for different reasons are NOT duplication. Don't force DRY.

---

## 4 · Single Responsibility

```
┌──────────────────────────────────────────┐
│  SRP IS NOT: "a class does one thing"    │
│                                          │
│  SRP IS: "a class has ONE REASON         │
│           to change"                     │
│                                          │
│  KEY QUESTION:                           │
│  "Who would ask to change this code?"    │
│                                          │
│  If answer has 2+ actors → split         │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  COHESION  = related things        │  │
│  │              stay together         │  │
│  │                                    │  │
│  │  COUPLING  = unrelated things      │  │
│  │              stay apart            │  │
│  │                                    │  │
│  │  GOAL: High cohesion,              │  │
│  │        Low coupling                │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

**Key insight:** Don't split for the sake of splitting. 47 tiny classes is worse than 1 well-organized class. Split when there are real independent reasons for change.

---

## 5 · Comments

```
┌─────────────────────────────────────┐
│       COMMENT DECISION TREE         │
│                                     │
│  Can code be clearer? ─── YES ───→  │
│         │               Refactor,   │
│         │               don't       │
│        NO               comment     │
│         │                           │
│         ▼                           │
│  Comment the WHY                    │
│  (never the WHAT)                   │
│                                     │
│  ┌─────────────────────────────┐    │
│  │ GOOD: Business decisions,   │    │
│  │       external constraints, │    │
│  │       non-obvious WHY       │    │
│  │                             │    │
│  │ BAD:  What code does,       │    │
│  │       commented-out code,   │    │
│  │       changelogs            │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
```

**Key insight:** An outdated comment is worse than no comment. It's a sign pointing to a wall.

---

## 6 · Error Handling

```
┌─────────────────────────────────────┐
│       ERROR HANDLING RULES          │
│                                     │
│  1. NEVER return null               │
│     → throw or return default       │
│                                     │
│  2. NEVER swallow errors            │
│     → handle or propagate           │
│                                     │
│  3. Errors need CONTEXT             │
│     → what failed, where, why       │
│                                     │
│  4. Separate error flow from        │
│     business flow                   │
│                                     │
│  ┌─────────────────────────────┐    │
│  │ ✗ "Something went wrong"    │    │
│  │ ✓ "Payment failed for user  │    │
│  │    123: card expired"       │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
```

**Key insight:** Returning null forces everyone to check `if (result !== null)` everywhere. It's a time bomb.

---

## 7 · Code Smells

```
┌──────────────────────────────────────────┐
│          THE 3 SMELL FAMILIES            │
│                                          │
│  BLOATERS (too big)                      │
│  ├─ Giant functions (>20 lines)          │
│  ├─ God classes (does everything)        │
│  └─ Long parameter lists (>3)            │
│                                          │
│  COUPLERS (know too much)                │
│  ├─ Feature envy (uses other's data)     │
│  ├─ Message chains (a.b().c().d())       │
│  └─ Inappropriate intimacy               │
│                                          │
│  DISPENSABLES (shouldn't exist)          │
│  ├─ Dead code                            │
│  ├─ Speculative generality               │
│  └─ Redundant comments                   │
│                                          │
│  SMELL DETECTED → REFACTORING NEEDED     │
└──────────────────────────────────────────┘
```

**Law of Demeter:** Talk only to your immediate friends. Don't chain through objects.

---

## 8 · Refactoring

```
┌──────────────────────────────────────────┐
│          SAFE REFACTORING                │
│                                          │
│  1. No tests? → Write tests FIRST        │
│  2. One small change at a time           │
│  3. Run tests after each change          │
│  4. Commit often                         │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  3 TECHNIQUES = 80% OF CASES       │  │
│  │                                    │  │
│  │  • Extract Method                  │  │
│  │    (pull code into named function) │  │
│  │                                    │  │
│  │  • Guard Clauses                   │  │
│  │    (early returns, no nesting)     │  │
│  │                                    │  │
│  │  • Rename                          │  │
│  │    (clarity without logic change)  │  │
│  └────────────────────────────────────┘  │
│                                          │
│  BOY SCOUT RULE:                         │
│  Leave code better than you found it     │
│  (one small improvement, every time)     │
└──────────────────────────────────────────┘
```

**Key insight:** Refactoring ≠ Rewriting. Small changes, tests pass, low risk.

---

## 9 · Pragmatic Mindset

```
┌──────────────────────────────────────────┐
│       3 PRINCIPLES THAT MATTER           │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  BROKEN WINDOWS                    │  │
│  │  One hack tolerated → all hacks    │  │
│  │  tolerated → unmaintainable code   │  │
│  │                                    │  │
│  │  Fix now or ticket with date.      │  │
│  │  "Later" = never                   │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  ORTHOGONALITY                     │  │
│  │  Changing A breaks B? → Coupled    │  │
│  │  Changing A, B untouched? → Good   │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  TESTING = DESIGN FEEDBACK         │  │
│  │  Hard to test? → Bad design        │  │
│  │  Easy to test? → Good design       │  │
│  │                                    │  │
│  │  Don't fix the test.               │  │
│  │  Fix the code.                     │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

---

## The 9 Rules (One Line Each)

```
┌──────────────────────────────────────────┐
│                                          │
│  1. Name reveals intent, no comments     │
│                                          │
│  2. Function does ONE thing              │
│                                          │
│  3. Simple > Complex > Complicated       │
│                                          │
│  4. Don't repeat business logic          │
│                                          │
│  5. Build for today, not "someday"       │
│                                          │
│  6. Comment WHY, never WHAT              │
│                                          │
│  7. Errors need context, never null      │
│                                          │
│  8. Refactor small, with tests, always   │
│                                          │
│  9. Hard to test = hard to maintain      │
│                                          │
└──────────────────────────────────────────┘
```
