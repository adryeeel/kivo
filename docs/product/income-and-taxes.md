# Private income, SS/IRS and household contributions

Income belongs to the person who earned it. Salary, self-employed receipts, employers/clients, gross amounts, withholding, tax notices and payment history remain in Personal. Family can see only each member’s agreed contribution amount for a month, alongside the shared expenses and balances it could already access. Never expose income percentages, tax profiles or a calculation basis through the family contribution response.

The current dashboard is a tab-local sample implementation. It supports private income entry/correction, recorded SS/IRS withholding, tax notices and partial/full payment records, and sharing an agreed monthly contribution. It does not authenticate users, connect to Finanças or Segurança Social, calculate statutory liabilities, file returns, verify payments or persist changes. The demo snapshots contain fictional amounts and dates; the privacy labels describe the intended production boundary, not an implemented authorization service.

## Income types and calculations

Salary records contain received date, description, gross income, SS withheld and IRS withheld from a payslip. Self-employed records contain received date, description, income excluding VAT and IRS actually withheld on the receipt. Self-employed SS is tracked through contribution notices, not a salary-withholding field. No universal percentage is automatically applied to either type.

The preview calculates `after_recorded_ss_irs = gross - ss_withheld - irs_withheld`, using integer cents. It rejects negative/unsafe amounts, zero gross and deductions exceeding gross. This subtotal is labeled **After recorded SS/IRS**, not take-home pay, final taxable income or available bank balance: it omits other payslip deductions/allowances, later tax assessments, private expenses, debt payments and cash commitments. An income correction preserves its ID so any private notice context remains linked.

Withholding is already deducted from an income record. It must not also create an unpaid tax notice, expense or second reduction of that same income. Final IRS assessment is separate from annual withholding. Salary and self-employed income may coexist for one owner; this does not authorize combining their legal contribution calculations or assuming an exemption.

## SS and IRS payment tracking

A tax notice records SS or IRS, a description, the amount **still due after existing credits at entry**, an explicit due date and optional private income context. General/annual assessments need not link to one income entry. The link provides context, not proof that one receipt alone generated the assessment or that the income list covers a complete tax period.

Later payment events contain an ID, positive amount and actual business date. The tracker subtracts their sum from the recorded notice balance. Partial payments retain the remaining amount and history. A zero remaining balance is Paid; otherwise an expired due date is Overdue, and a future/current notice is Due or Part paid. Paid means self-reported, not government-confirmed. Withholding is never subtracted again from a notice that already incorporates its credits.

Reject overpayments, duplicate event IDs, invalid dates, future-dated completed payments and unsafe monetary values. Recording a payment does not initiate a transfer or automatically add a spending expense. The preview keeps all notices visible, including future due dates, independently of the income month selector. Its summary labels outstanding notices separately from monthly income. Income dates are limited to the available sample periods; tax due dates are copied from documents and are not generated statutory deadlines.

Production needs immutable events, receipt/reference storage policy, explicit corrections/reversals with a reason, notice reconciliation and an audit history. Saving should retain fields on failure and report stale balances or duplicate retries. Actual tax payments and payroll withholding must be represented consistently in future cash-flow reports without counting both the gross-to-net deduction and a duplicate expense.

## Household contribution agreements

A contribution is `{month, member_id, amount_minor}`. A member can set their own agreed amount, including zero; other members can read the shared commitments. The shared screen shows each amount, the total agreed, and any gap or surplus against the household’s monthly budget. Contributions are agreed explicitly; they are not inferred from another member’s income, nor calculated as an exposed salary percentage. Income changes never silently publish or change a contribution.

Sharing a contribution is not recording a transfer, funding a shared account or confirming a settlement. It must not alter expense shares, paid amounts, category budgets, goals or net member balances. Someone can still pay a family expense personally and be owed money under the existing expense/share and settlement rules. Unspent planned contributions do not create a debt. A future shared-wallet/cash-contribution ledger requires a separate contract.

The prototype exposes the contribution card in Family Overview, Family Expenses and Personal → Income & taxes. Each caller passes shared household data, never other members’ income or tax data. Saving only replaces the current member’s record for the selected month. The existing equal expense split remains unchanged; agreed funding amounts are not substituted for those shares.

## Screen design

Personal navigation adds **Income & taxes**, with a shortcut in Personal Overview. The header keeps the month selector and compact Add income action. The screen leads with the after-withholding subtotal, keeping gross income and outstanding notices secondary. Income rows show type, date and the after-SS/IRS amount; expandable details reveal gross income and deductions. Add/update dialogs use actual payslip/receipt fields.

A separate Tax payments panel shows notice dates, outstanding amount, paid-to-date and due/overdue/paid status, with income context and individual payments in expandable history. Users can add a notice, inspect its private income context and record partial or final payments. Focus returns to the action after partial payment, or to the notice heading when the final payment removes that action. The shared contribution card explains exactly what becomes visible to the family. The mobile dock keeps its existing four shortcuts; these additional screens remain in the sidebar.

Keep the existing Kivo tokens, compact pill buttons, touch targets, blurred modal backdrop, wrapping and reduced-motion behavior. Empty income/notice lists provide the corresponding next action. Invalid deductions or payments keep their inputs and show a useful error. Production additionally covers pending writes, network errors, stale updates, revoked access and missing/unsupported tax profiles.

## Production boundary and delivery

`apps/web/src/parts/dashboard/features/income/helpers/income.ts` owns the preview types, integer arithmetic, date validation and notice-payment checks. `DashboardData` adds private `income` and `taxNotices` arrays plus shared `contributions`; Family sample arrays contain no income or tax records. `saveIncome`, `saveTaxNotice`, `saveTaxPayment` and `saveContribution` are the current client-state boundaries. Replace them with authenticated, validated, versioned API operations and refresh authoritative data after success. Do not trust a hidden navigation item as authorization, or ship other members’ private snapshots to a Family client.

Planned routes under `/api/workspaces/:wid`:

| Resource                    | Scope and behavior                                                                                              |
| --------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `/income`                   | Personal-owner list/create/versioned correction/void; preserve the original financial fields and source history |
| `/tax-notices`              | Personal-owner notice list/create/reconcile/archive, including private income references in the same workspace  |
| `/tax-notices/:id/payments` | Personal-owner idempotent payment/reversal with a fresh remaining-balance check in the same transaction         |
| `/contributions?month=...`  | Family-member read of explicit agreements only; member-scoped, versioned update of their own amount             |

Apply the [financial/privacy contract](architecture.md) for session-derived actors, same-workspace references, idempotency, optimistic versions, locking, export authorization and access revocation. Family contribution projections must use a dedicated response with amount/month/member identity only, without joins returning private income IDs, withholding or tax profiles. Income/tax corrections and transfers cannot mutate family obligations as an incidental side effect.

### Statutory calculation stage

Automatic statutory estimates remain planned. Production profiles must distinguish employee salary and self-employment, residence/region, tax year/payment date, dependents and relevant special regimes, activity/revenue basis, exemptions, mixed employment, and official assessments. Keep source/rule versions and effective dates with every estimate; show unsupported cases rather than silently applying a flat rate.

Employee SS is generally withheld and remitted by the employer. Salary IRS uses applicable dated withholding tables and personal circumstances; withholding does not establish final annual IRS. For example, the official mainland rules include a specific November 2026 adjustment, so a single undated annual table is insufficient. Self-employed SS uses a separate declaration/basis process; quarterly income, activity type and exemptions can matter. Final IRS, payments on account and withholding need distinct records and must not be interchangeable tax rates on monthly gross income.

Before enabling calculated amounts, validate each supported profile against official examples and documents, define rounding and adjustments, handle effective-date changes without rewriting history, and let the owner record actual assessed/payslip amounts. Keep a planning estimate distinct from a confirmed notice or payment. VAT calculation/returns, tax filing, bank/government integration, household joint-tax disclosure and percentage-based contribution suggestions are separate future work.

### Acceptance

- Both income types can be entered and corrected; self-employed receipts cannot accidentally become salary SS withholding.
- After-withholding arithmetic agrees with the entered amounts, and recording a notice payment does not reduce income a second time.
- Partial, final, overdue and future notice states remain coherent; invalid/duplicate/over-balance payments are rejected.
- Family can see an agreed monthly amount but no salary/client names, gross amounts, withholding, tax profiles, notices or history.
- Changing a contribution or private income/tax record leaves existing family expenses and net balances unchanged; personally paid family expenses remain inspectable and can be owed later.
- Month switching, tab-local edits, keyboard focus, blurred dialogs, empty states, narrow layouts and enlarged text work with the real UI primitives. Production adds cross-user/API privacy, race/idempotency and reload-persistence tests.

## Verified references

[gov.pt’s employee SS guidance](https://www.gov.pt/servicos/obter-informacoes-sobre-as-contribuicoes-para-a-seguranca-social-pagamento-de-entidade-empregadora-por-trabalhador-por-conta-de-outrem) distinguishes employer remittance from employee withholding. [Portal das Finanças’ salary FAQs](https://info.portaldasfinancas.gov.pt/pt/apoio_contribuinte/questoes_frequentes/pages/faqs-00354.aspx) demonstrate the role of personal circumstances and deductions in withholding. [Despacho 12523-A/2026](https://diariodarepublica.pt/dr/detalhe/despacho/12523-a-2026-1180337885) illustrates effective-date-specific salary withholding. These sources inform the planned calculation boundary; their examples are not implemented as a general calculator.

[gov.pt’s self-employment guide](https://www.gov.pt/guias/trabalhar-por-conta-propria-guia-para-trabalhadores-independentes/obrigacoes-fiscais-e-pagamentos-impostos-e-contribuicoes) distinguishes receipt withholding, annual IRS and SS declarations. Rates, deadlines and eligibility must be reverified for the profile and period before implementation. The current preview intentionally records actual documents instead of claiming to model every tax regime.
