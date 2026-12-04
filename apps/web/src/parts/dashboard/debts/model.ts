export const maxTrackedDebts = 50;
export const maxProjectionMonths = 600;

export interface Debt {
    id: string;
    name: string;
    kind: 'credit-card' | 'loan' | 'instalment';
    balanceMinor: number;
    annualRateBps: number;
    minimumPaymentMinor: number;
}

export interface DebtPlan {
    monthlyBudgetMinor: number;
    strategy: 'avalanche' | 'snowball';
    paidMonths?: string[];
    paidPayments?: Record<string, string[]>;
}

export type DebtPlanUpdate = (plan: DebtPlan) => DebtPlan;

export interface DebtPayment {
    debtId: string;
    paymentMinor: number;
    interestMinor: number;
    balanceMinor: number;
}

export interface DebtMonth {
    month: number;
    balanceMinor: number;
    paymentMinor: number;
    interestMinor: number;
    payments: DebtPayment[];
}

export interface DebtProjection {
    status: 'paid-off' | 'below-minimum' | 'not-decreasing' | 'over-horizon';
    months: DebtMonth[];
    totalInterestMinor: number;
    totalPaidMinor: number;
}
