# Product roadmap

This is the planned product and delivery sequence, migrated from [PR 1](https://github.com/adryeeel/kivo/pull/1). The current frontend has a home hero, an interactive login preview, and a [dashboard preview](dashboard.md) with tab-local sample interactions. Authentication, API access, persistence and production financial features remain unimplemented. All journeys and capabilities below describe the planned product.

See [Product architecture](architecture.md) for the financial and privacy contract and [Delivery](../delivery/README.md) for the current build and deployment process.

## Product outcome

A family can answer three questions on a phone: what did we spend, who owes whom, and how close are we to our shared goals? Each member can separately manage personal expenses without exposing them to the family.

The priority is manual tracking plus splitting, with family splitting and goals ahead of personal budgeting. The product should use a compact, mobile-first layout. The broader visual direction remains a design decision.

## First release

| Priority | Capability                      | Completion evidence                                                                                                                                                           |
| -------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | Family workspace and membership | Two verified users join one household through a single-use invitation                                                                                                         |
| 1        | Shared expenses                 | One payer; selected participants; equal or exact-amount shares; category, date, note                                                                                          |
| 1        | Balances and settlements        | Members see what they owe or are owed; recipient confirms a recorded payment                                                                                                  |
| 1        | Shared goals                    | Target, optional date, member contributions, reversals, progress and history                                                                                                  |
| 2        | Private personal workspace      | Personal expenses and income are inaccessible to other members, including the owner                                                                                           |
| 2        | Income and SS/IRS tracking      | Salary and self-employed records stay private; separate withholding from notice payments and share only agreed household amounts; see [feature contract](income-and-taxes.md) |
| 2        | Salary deductions               | Define gross salary and Social Security and IRS withholding options; manage finances using take-home pay                                                                      |
| 2        | Bills and budgets               | Fixed bills have a monthly plan and recorded payments. Personal limits reset monthly and count private spending plus the member’s own family shares.                          |
| 2        | Personal debts and payoff plans | Private lender balances, supported interest rules, monthly/target-term plans and payment reconciliation; see [feature contract](debts.md)                                     |
| 2        | Search, filters, export         | Workspace-scoped date/category/member filters and CSV export                                                                                                                  |

Do not require bank accounts to record an expense. This version tracks declared spending and obligations; it does not claim to know bank balances. Multiple payers, percentage/weighted splits, bank sync, receipt OCR, automated bill posting, category spending limits, multi-currency conversion, investments, tax reports, native apps, and offline writes are later decisions. No payment is initiated by Kivo. Refunds initially correct the original expense and shares with visible history; dated refund cash-flow reports and corrections involving departed members are deferred.

## Defaults and open decisions

Proceed with EUR, English, one personal workspace plus a shared household, and Europe/Lisbon as initial defaults. Locale and timezone are stored explicitly; formatting must not assume every user shares the developer's machine settings. Currency is fixed once a workspace has financial records. V1 uses one currency across a user's personal and shared views; a mismatch must block aggregation.

Before a production pilot, validate currency/locale, hosting region and backup requirements, email delivery for verification/reset, and the applicable Portuguese salary deduction rules and update process. Pricing, subscriptions, and bank providers are outside this planning slice.

## Main journeys

### Create a household and invite a member

Sign up, verify email, name a household, and copy an invitation link addressed to a verified email. The recipient signs in and accepts. Only the owner manages invitations and membership. Members see who can access the shared workspace; the personal workspace is labeled private from the first visit.

### Add and split a family expense

From Family, tap Add expense. Enter amount and merchant/description, choose who paid, select participants, then preview each share. Equal is the default; exact amounts support unequal contributions without percentage rounding. Save once and show the persisted result with balances refreshed.

Example: Ana pays EUR 90 for groceries split equally among Ana, Bruno, and Clara. Each person's spending share is EUR 30. Ana is owed EUR 60; Bruno and Clara each owe EUR 30. This does not expose any personal expenses or salary.

### Settle up

Bruno records EUR 30 sent to Ana outside Kivo. The record is Pending until Ana confirms receipt; only then do balances change. The UI says Record payment, not Pay. A confirmed settlement is not new spending or income. Show the date, parties, status, and history. Reversals require both parties' confirmation.

### Save toward a common goal

Create Summer holiday, target EUR 2,400, optional deadline. Each member can mark a contribution as saved and see attribution and progress. These are self-reported earmarks, not bank deposits or debts. Explain this next to the contribution action. Moving money between real accounts is outside the first release.

### Manage personal finances

Switch to Personal. Record private expenses and income. A personal summary can include the member's own family expense shares, clearly separated from private entries; it never copies the full family payment into the personal ledger. The combined view uses compatible currency and calendar settings only.

For Portugal, define a gross salary and configure the applicable Social Security contribution and IRS withholding. Show the deductions and estimated net salary, and use the net amount for personal income and budgeting. Allow the member to enter the actual net pay from a payslip when it differs from the estimate. Keep salary, tax settings and deductions private to the personal workspace. Withholding is an estimate of tax paid during the year, not a final IRS assessment; tax filing and reports remain outside this release.

### Track private income and taxes; agree home contributions

Record salary payslip deductions and self-employed receipts in Personal → Income & taxes. Track SS/IRS notices and partial/full payments separately from tax already withheld. Share only an agreed monthly contribution amount with the household. Income sources, amounts and tax details stay private; the contribution does not change how personally paid family expenses become owed balances. The [income/tax contract](income-and-taxes.md) owns source rules, accounting/privacy boundaries, prototype scope and API acceptance.

### Track borrowing and plan repayment

From Personal → Debts, add a loan, credit card or instalment plan from a statement. Choose a monthly debt budget or target term and inspect the principal/interest schedule. Reconcile actual payments separately from hypothetical plans, keep lender balances out of family settlements, and never count principal repayment as new spending. The [debt feature contract](debts.md) owns privacy, calculation assumptions, ledger/API design, supported contract methods and phased delivery. A fixed-rate sample design is implemented; persistence and contract-aware accrual remain planned.

## Navigation and screen scope

The current dashboard uses a space selector in the sidebar. Family navigation contains Overview, Expenses, Balances, Goals and Insights. Personal contains Overview, Expenses with the monthly budget, Savings, Insights, Debts and Income & taxes. Contribution agreements are visible in Family Overview and Expenses. The header opens the mobile sidebar; the dock keeps Overview, Expenses and Goals in Family, or Overview, Expenses and Savings in Personal. Both docks include Insights. Debts is also reachable from the Personal Overview payoff card. Future membership/export/settings destinations belong in the sidebar when implemented. Personal mode has no family-balances screen.

Screens must cover first-run, loading, empty, populated, validation failure, network failure, stale-edit conflict, and access-revoked states. Empty household onboarding leads to inviting a member; empty expenses lead to Add expense.

## Delivery slices

Each slice ends with a critique, fixes, and evidence in [reviews](../reviews.md). These are ordered milestones, not unsupported calendar estimates.

| Slice                      | Deliverable                                                                                                                       | Exit criteria                                                                                                    |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1: foundation and identity | API + web health path, PostgreSQL migrations, sessions, workspace authorization                                                   | Clean install/build; fresh DB migration; two-user privacy tests; CI checks enabled                               |
| 2: family splitting        | Invite/join, expense creation/list/detail/edit/void, equal/exact shares, balances                                                 | EUR 90 example works end to end; cents, duplicate retry, concurrency and cross-household tests pass              |
| 3: settlement              | Suggestions, record payment, recipient confirmation, reversal history                                                             | Pending does not affect debt; simultaneous confirmation is safe; no double-counted spending                      |
| 4: common goals            | Goal creation, contributions, reversal, progress                                                                                  | Concurrent changes cannot create negative progress; history identifies contributors; no debt changes             |
| 5: personal and budgets    | Private income, withholding and SS/IRS notices, household contribution agreements, own family shares and Personal monthly budgets | Owner cannot access another member's data; salary deductions are verified; totals agree with raw records         |
| 6: personal debts          | Private debt snapshots/plans, payment reconciliation and explicitly supported interest methods                                    | [Debt acceptance](debts.md#delivery-and-acceptance), statement agreement, privacy and no double-counted expenses |
| 7: pilot hardening         | Export, failure/recovery UX, backups/restore, performance and real-device review                                                  | Acceptance journey passes on mobile and desktop; restore rehearsed; known limits documented                      |

Foundation should ship a minimal vertical path, not empty feature folders or a large generated component catalog. The first usable product demo is two verified users joining one household, recording and splitting a persisted expense, checking who should repay whom, and confirming a repayment. Both users must see the resulting balances while their private records stay inaccessible to each other. Then verify a shared goal contribution. Defer category-limit editing until this journey has evidence.

## Verification strategy

- Unit tests: exact cent allocation, deterministic remainders, balances, reversals, safe integer bounds, and budget inclusion rules. Include unchanged balances while a reversal awaits approval, and own-share-only historical summaries after membership removal.

- API integration tests against PostgreSQL: authorization and privacy on every resource family, invite acceptance, atomic writes, uniqueness, and concurrent mutations. In-memory mocks cannot establish transactional correctness.

- Browser acceptance: two users join, split EUR 90, confirm settlement, contribute to a goal, switch personal/family, and verify private entries stay private.

- UI checks: keyboard and screen-reader basics, contrast, 320/390/768/1440 px, 200% zoom, long names, empty/error states, and slow-network duplicate taps.

- Before pilot: real iOS Safari and Android Chrome checks; mobile emulation is useful evidence but cannot establish hardware keyboard/safe-area behavior.

The intended CI gate includes frozen-lockfile install, lint, typecheck, relevant unit/integration tests, and builds for both applications when they exist. Add the browser journey once slice 2 provides meaningful UI; include settlement and goals as they arrive. Do not invent a coverage percentage as a substitute for the financial and authorization cases.

Quality targets to measure during implementation: no horizontal page overflow at 320 px, interactive controls at least 44 px, p95 expense-list API under 300 ms on a documented 10,000-expense test household, and LCP under 2.5 seconds on a documented mid-range mobile profile. These are targets, not measured results.

## Release boundary

The pilot needs secure sessions, email verification/reset, deterministic money rules, private-workspace isolation, recoverable history, and tested backups. Deployment target and operational costs remain open. No runtime, cloud resources, mail, payment, or deployment action is authorized merely by this plan.
