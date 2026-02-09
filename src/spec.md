# Specification

## Summary
**Goal:** Build a production-ready restaurant POS with a full touch-first multi-screen frontend and a single-canister Motoko backend supporting end-to-end POS workflows, role-based access, and correct accounting (credit ≠ cash).

**Planned changes:**
- Implement 10 routed React screens as real components: Login, Main POS Sales, Credit Customer Modal, Owner/Manager Dashboard, Credit Ledger (list + customer detail), Receive Credit Payment, Expense Entry, Petty Cash, Inventory, Profit & Loss (Owner-only).
- Apply a consistent restaurant-grade UI theme with large touch targets, fast navigation (max 2 clicks per action), and Light/Dark mode; use red for Credit/Due and green for Cash received; avoid flashy animations.
- Add custom on-canister username/mobile + password authentication in Motoko with roles (Cashier/Manager/Owner) and frontend login flow with role-based redirects and route guards.
- Implement Motoko persistent data models and CRUD/query APIs for menu items/categories, orders/bills/line items, taxes/discounts, payments (Cash/UPI/Card/Split/Credit), customers + credit ledger, credit payments, expenses, petty cash ledger + daily close, inventory + stock levels/reorder, and reporting aggregates.
- Implement the main POS sales workflow (menu browse/search, item add/remove, qty adjustments, totals, order type, auto bill numbering, payment selection including split) backed by persisted orders.
- Implement Credit (Due) workflow with mandatory customer capture modal and ledger updates; ensure dashboards/reports treat credit separately from cash.
- Implement credit ledger list, customer detail/history, and receive-payment flow with partial payments and immediate UI updates via React Query invalidation.
- Implement expense entry persistence and include expenses in daily summaries and P&L calculations.
- Implement petty cash opening/in/out, running balance, and daily close with mismatch warning; ensure cash balance is computed correctly.
- Implement inventory list with low-stock indicator, persisted stock adjustments, and backend methods suitable for POS usage.
- Implement operational actions: Hold Bill (persist suspended order), Cancel (void with audit trail and excluded from totals), and Print Bill (browser print-friendly receipt view).
- Wire all frontend data fetching/mutations to the Motoko backend using React Query with appropriate loading/error states and fast, safe refresh behavior.

**User-visible outcome:** Users can log in with username/mobile + password, are routed based on role (Cashier to POS; Manager/Owner to Dashboard), run sales (including credit due), manage credit ledger/payments, enter expenses, manage petty cash and inventory, print/hold/cancel bills, and view dashboard metrics and owner-only P&L—using a consistent touch-first UI with light/dark mode and correct separation of credit vs cash.
