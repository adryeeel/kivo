# Personal debts and repayment plans

This feature lets someone answer: what do I owe, what does it cost to carry, and what monthly commitment could clear it? Lender debts belong in the Personal workspace. Family Balances continues to mean obligations between household members; it must not include or expose a member’s loans or cards.

The dashboard currently implements a **sample design and fixed-rate planning calculator**, not authoritative servicing or payment recording. It supports manual debt snapshots, editing balances/rates/minimums, monthly budget scenarios, avalanche/snowball order, target-term estimates, and an amortization preview. Edits and plans live in React state and reset on reload. The production capabilities below remain planned until the API, authorization, ledger and contract calculations exist.

## First usable product

Support personal loans, credit cards and instalment plans in EUR. A debt has a name, current outstanding balance, statement date, nominal annual interest rate, minimum contractual payment, lender/type and active/paid/archived status. Do not request account numbers in the first release. Zero-interest debts are valid. A zero outstanding balance is paid off and requires no allocation. Archiving never deletes balance or payment history.

A plan has one total monthly debt budget, a strategy, a start period and optional target payoff month. The budget includes every minimum payment; extra money follows the chosen order. Keep that total commitment constant as debts finish, reallocating unused money to the next eligible debt. Avalanche orders by highest interest rate; snowball orders by lowest remaining balance. Explain the trade-off without claiming one is always suitable for the user. Neither strategy establishes affordability; income, contractual restrictions and essential costs need separate review.

For a target term, calculate the lowest monthly amount, to the cent, that completes the supported simulation by the target while meeting all minimums. If the target is impossible under a supported contract, show the reason and a longer term or editable budget. Never fabricate a payoff date for a budget below minimums, negative amortization, unsupported terms or an exhausted simulation horizon.

### Primary journeys

1. **Add or update a debt.** Enter the latest statement balance and date, interest terms and minimum due. Preview the resulting plan. Saving a new snapshot is a reconciliation with history and an explicit difference, not an inferred payment. Changing a rate creates a dated rate event; do not recalculate historical charged interest using today’s rate.

2. **Find a sustainable monthly plan.** Adjust the total amount and see estimated payoff month, remaining interest, total payments and per-debt allocation. Alternatively choose a target term and apply the calculated monthly amount. Persist the accepted scenario separately from actual balances and payment events; scenario changes never create financial transactions.

3. **Understand each month.** Show the month, opening balance, payment, interest/fees, principal reduction and closing balance, with per-debt detail. Identify when one debt finishes and where its allocation moves. Keep the final payment at the amount actually required, rather than charging a full extra month.

4. **Record and reconcile a real payment.** Enter business date and the lender’s principal, interest and fees breakdown; show total and remaining balance. Unverified estimates cannot be posted as actual interest. Handle partial, missed and extra payments and statement adjustments as dated events. Edits/reversals retain the original record and an audit reason. Reconcile the new statement before forecasting again.

5. **Finish a debt.** Confirm a zero reconciled balance, mark it paid and retain history. Show the new allocation to remaining debts. Do not promise account closure or a released guarantee merely because the tracked balance is zero.

## Calculation contract

### Implemented preview model

[The debt projection module](../../apps/web/src/parts/dashboard/debts/projection.ts) owns the pure calculator. Amounts are integer cents, annual nominal rates are integer basis points, and business periods are calendar months. The model starts from the declared current balance. The first simulated payment is in the month after the sample `asOf` month; it is not a real due date.

For each month:

1. Calculate each debt’s interest as `round(opening_balance_minor × annual_rate_bps / 120000)`. This is nominal annual rate divided by 12, rounded half up to cents before allocating payments.

2. Reserve the entered fixed minimum for each active debt, capped at balance plus that month’s interest. Reject a total budget below these payments. If the budget cannot reduce aggregate principal after interest, return an explicit non-decreasing result.

3. Allocate the remaining budget by the selected strategy. Avalanche uses descending rate; snowball uses the remaining balance after minimums. Equal priorities use stable debt IDs. Pay off a target only up to its remaining balance and roll surplus into the next target in the same month.

4. Carry closing balances forward and stop at zero or the bounded 600-month horizon. A target-term search uses this same rounded simulation, including minimum constraints, so the displayed payment and schedule agree.

The preview accepts nominal rates from 0 to 100%, balances from 0 to EUR 10 million per debt, positive fixed minimums up to EUR 10 million, and at most 50 debts. Input validation, safe integer bounds, capped final payments and deterministic allocation are covered by tests. Zero-balance debts contribute no interest or minimum. No empty or invalid input is silently treated as an interest-free contract.

The preview holds rates and minimums constant and assumes month-end payments. It excludes new borrowing, fees, insurance, taxes, daily interest, promotional expiry, variable rates and early-repayment penalties. These assumptions stay visible on the screen and in the estimate explanation. Updating a snapshot does not create a payment, charge interest to a real account, or modify expense totals.

### Production interest support

Do not assume one annual percentage field is sufficient for every contract. Store the calculation method, currency, rate precision, day-count basis, compounding and rounding rules, statement/due dates, minimum-payment formula, and dated rate periods. Cards may have separate purchase/cash-advance/transfer balances, different rates, grace periods and promotional expiry. Loans may have variable indexes, accrued interest, fixed due dates, fees and prepayment rules. Clearly mark unsupported terms instead of returning an apparently exact schedule.

For Portuguese credit, nominal TAN describes interest; TAEG includes additional costs. Do not use a cost-inclusive TAEG as the nominal accrual rate. Likewise, distinguish nominal rate inputs from differently defined APR disclosures. Confirm jurisdiction and contractual basis before enabling a production rule. The product must let a user compare estimated accrual with the actual statement and explain differences rather than silently changing the lender’s numbers.

Authoritative accrual uses server-owned, versioned rules and deterministic decimal/integer arithmetic with declared rounding boundaries. Audit which snapshot, contract rules, rate events, strategy and payment budget produced a projection. Validate supported contract types against independent lender examples and reconciled statements before claiming accurate interest calculation. Never accrue additional actual charges because a user opens the dashboard.

## Data, privacy and API boundary

The current `DashboardData` snapshot adds `debts` and `debtPlan`; Family samples contain no lender debts. `DebtEditor` writes a manual snapshot through `Dashboard.saveDebt`, and `Debts` updates the local plan through `saveDebtPlan`. Replace those boundaries with validated API mutations and refresh the authoritative snapshot after success. Projection requests must be read-only and must not accrue or post charges. In production, keep edits as draft scenarios and persist an accepted plan with an explicit, versioned Save plan action; do not map every preview keystroke directly to a write. Production loading must return only debts the authenticated personal owner can access; hiding a navigation item is not authorization.

Planned entities:

| Entity           | Essential fields                                                                                                                             |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Debt account     | Personal workspace/owner, type, name, currency, version, status and supported contract configuration                                         |
| Balance snapshot | Debt, effective business date, principal/accrued amounts, statement balance, source and reconciliation reason                                |
| Debt event       | Debt, date, kind (advance, payment, interest, fee, reconciliation, reversal), exact component amounts, source, idempotency key and actor     |
| Rate period      | Debt/balance bucket, effective start/end, nominal rate, index/spread if supported and calculation-rule version                               |
| Repayment plan   | Workspace, version, monthly budget, strategy, start/target period, included debt IDs and input snapshot versions                             |
| Projection       | Plan inputs/hash, rule version, generated-at timestamp, assumptions, status and bounded monthly/per-debt results; never a posted transaction |

Proposed route families under `/api/workspaces/:wid`: `/debts` for list/create/detail/versioned update/archive, `/debts/:did/snapshots` for reconciliation, `/debts/:did/events` for supported events/reversals, `/debt-plan` for saved plan settings, and `/debt-plan/projection` for previews. Every operation verifies personal ownership and referenced workspace/debt IDs. Apply the existing idempotency, optimistic version, transaction, audit, export and access-revocation requirements from [Product architecture](architecture.md). Validate monetary/rate bounds and reject stale snapshots rather than overwriting them. Never expose another member’s debts, including to a household owner.

### Relationship to other totals

Debt liabilities and lender payments do not enter household member balances or settlements. A credit-card purchase is an expense when recorded; repayment of that same principal is not another expense. Loan proceeds are borrowed funds, not salary or earned income. Principal repayment is a financing/cash commitment, excluded from spending-category budgets. Actual interest/fees may be expenses, linked once to the debt event; do not count them again through a statement total or imported bank transfer. The preview creates no such events and leaves all existing spending/budget totals unchanged.

A future cash-commitments view can include the full debt payment alongside expense budgets and savings allocations. Label this separately and avoid presenting a category budget’s remainder as money available to service debt. Shared/joint lender debts, guarantees and multi-currency borrowing require an explicit ownership/allocation design and remain later work.

## Dashboard design

Personal navigation adds **Debts**. The mobile dock retains its four current shortcuts; the sidebar and a Personal Overview payoff card provide entry points. Family navigation and balances remain scoped to household expenses and settlements.

The Debts view puts the summary, payment accrual table, accounts and payoff chart on one page. The table shows each month’s projected payment, principal, interest and remaining balance. Use the Month and Status column headers to filter by year and payment status. Expand a row to mark each scheduled debt payment paid and see how much is still due. The status labels are Overdue, Due, Upcoming and Paid. Earlier unpaid months are overdue and the current UTC month is due until every scheduled debt payment is marked paid. The settled confirmation appears when all payments for the current month and earlier months are marked paid. Payment statuses are sample data and reset on reload.

Account rows show type, nominal rate, statement balance, minimum and the allocation for the next unpaid month. Build or edit the plan from the debt toolbar, or open it from the prompt after adding an active debt. The planner groups target-term planning under Plan by payoff date. Changes update the table, payoff chart and dashboard summaries as you edit.

Cover empty and paid-off trackers, zero-rate debts, invalid/ambiguous inputs, underfunded minimums, interest-only/non-decreasing budgets, unavailable payoff within the horizon, final partial payments, and target terms constrained by minimums. Production also needs save-in-progress/error recovery, stale-edit conflicts, revoked access, unsupported contract methods, missing/outdated statements, rate changes and payment reconciliation. Keep user-entered fields after a failed API write.

## Delivery and acceptance

| Stage                   | Deliverable and exit criteria                                                                                                                                                                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Implemented preview     | Typed sample snapshots, local add/update and plan scenarios, automatic monthly estimate, schedule and clear assumptions; cent rounding, strategy, target-search, validation, privacy scope, zero/empty/underfunded, keyboard and narrow-screen tests |
| Persisted tracker       | Authenticated personal API, versioned statements/contracts/plans and audited history; cross-user access, stale edit, idempotency and reload persistence tests                                                                                        |
| Actual payment tracking | Supported events, reconciliation/reversal and linked financing-cost expenses; no duplicated purchases, principal expense, household debt or interest postings                                                                                        |
| Contract-aware accrual  | Explicit supported loan/card methods, dated rates/minimums/fees and independent statement fixtures; unsupported cases block exact payoff claims                                                                                                      |
| Pilot                   | Reconcile representative Portuguese contracts, verify accessible real-device flows and budget/cash-commitment wording; record unresolved rule limits                                                                                                 |

The preview is complete only when changes to amount/rate/balance update the schedule coherently, minimums are respected, total paid minus interest equals opening principal, final balances never go negative, and invalid plans have no fabricated payoff date. Editing or adding a private debt must not affect the family ledger, personal spending or household balances. Screenshots show layout quality, not financial reconciliation evidence.

## Research and design references

[CFPB’s amortization explanation](https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/) supports showing separate principal and interest. [CFPB’s card-interest explanation](https://www.consumerfinance.gov/ask-cfpb/how-does-my-credit-card-company-calculate-the-amount-of-interest-i-owe-en-51/) explains why a monthly fixed-rate card projection is only an estimate. [Banco de Portugal’s consumer-credit rates](https://clientebancario.bportugal.pt/pt-pt/taxas-de-juro-no-credito-aos-consumidores) distinguishes TAN and TAEG; its [consumer-credit simulator guide](https://clientebancario.bportugal.pt/pt-pt/manual-de-utilizacao-do-simulador-do-credito-aos-consumidores) informs the balance/rate/term inputs and separates additional charges.

[Monarch’s debt payoff calculator](https://www.monarch.com/calculators/debt-payoff-calculator) and [pay-down goals](https://help.monarch.com/hc/en-us/articles/44373293932052-Using-Pay-Down-Goals) inform the balance → monthly scenario → payoff timeline hierarchy. This is desk research and a Kivo design inference, not copied commercial source or user-testing evidence.
