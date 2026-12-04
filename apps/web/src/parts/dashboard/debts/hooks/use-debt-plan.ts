import { useState } from 'react';
import { formatMonth } from '@dashboard/utils/month';
import type { DashboardData } from '@dashboard/model';
import { formatMoney, parseAmount } from '@dashboard/utils/money';
import { projectDebt, paymentForTerm, monthlyInterest } from '@dashboard/debts/projection';
import { debtMonth, recordDebtPayment, nextUnpaidDebtMonth } from '@dashboard/debts/payments';
import { type DebtMonth, type DebtPlanUpdate, maxProjectionMonths } from '@dashboard/debts/model';

export function useDebtPlan(data: DashboardData, onPlanChange: (update: DebtPlanUpdate) => void) {
    const [targetMonths, setTargetMonths] = useState(24);
    const [budgetInput, setBudgetInput] = useState(
        (data.debtPlan.monthlyBudgetMinor / 100).toFixed(2),
    );
    const budget = parseAmount(budgetInput);
    const plan = { ...data.debtPlan, monthlyBudgetMinor: budget ?? 0 };
    const total = data.debts.reduce((sum, debt) => sum + debt.balanceMinor, 0);
    const active = data.debts.filter((debt) => debt.balanceMinor > 0);
    const minimum = active.reduce(
        (sum, debt) =>
            sum +
            Math.min(
                debt.minimumPaymentMinor,
                debt.balanceMinor + monthlyInterest(debt.balanceMinor, debt.annualRateBps),
            ),
        0,
    );
    const projection = total > 0 && budget !== null ? projectDebt(data.debts, plan) : null;
    const ready = projection?.status === 'paid-off';
    const required = total > 0 ? paymentForTerm(data.debts, targetMonths, plan.strategy) : 0;
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const monthLabel = (number: number, monthStyle?: 'short' | 'long') =>
        formatMonth(debtMonth(data.asOf, number), data.workspace.locale, monthStyle);
    const payoff = ready ? monthLabel(projection.months.length) : 'Review your plan';
    const nextUnpaid = ready ? nextUnpaidDebtMonth(projection.months, data.asOf, plan) : undefined;
    const setPaymentPaid = (
        month: string,
        debtId: string,
        checked: boolean,
        scheduled: DebtMonth['payments'],
    ) => onPlanChange((plan) => recordDebtPayment(plan, month, scheduled, debtId, checked));
    const planMessage =
        budget === null
            ? 'Enter a monthly amount using a decimal point.'
            : projection?.status === 'below-minimum'
              ? `This budget is below the ${money(minimum)} required for today’s minimum payments.`
              : projection?.status === 'not-decreasing'
                ? 'This payment does not cover estimated interest. Increase the monthly amount to reduce what you owe.'
                : projection?.status === 'over-horizon'
                  ? `This plan does not clear the debt within ${maxProjectionMonths / 12} years. Increase the monthly amount or review the rates.`
                  : '';
    const updateBudget = (amount: number) => {
        setBudgetInput((amount / 100).toFixed(2));
        onPlanChange((plan) => ({ ...plan, monthlyBudgetMinor: amount }));
    };
    const changeBudget = (value: string) => {
        setBudgetInput(value);

        const amount = parseAmount(value);
        if (amount !== null) {
            onPlanChange((plan) => ({ ...plan, monthlyBudgetMinor: amount }));
        }
    };
    const changeStrategy = (value: string | null) => {
        if (value === 'avalanche' || value === 'snowball') {
            onPlanChange((plan) => ({ ...plan, strategy: value }));
        }
    };

    return {
        plan,
        total,
        ready,
        money,
        budget,
        active,
        payoff,
        minimum,
        required,
        projection,
        monthLabel,
        nextUnpaid,
        budgetInput,
        planMessage,
        targetMonths,
        updateBudget,
        changeBudget,
        setPaymentPaid,
        changeStrategy,
        setTargetMonths,
    };
}
