import type { DashboardData } from '@dashboard/finance';
import { getHouseholdPlan } from '@dashboard/helpers/household-plan';

export function getContributionSummary(data: DashboardData, month: string) {
    return {
        month,
        workspace: data.workspace,
        currentMemberId: data.currentMemberId,
        members: data.members.map(({ id, name }) => ({ id, name })),
        comparisonLabel: data.recurringBills ? 'Bill plan' : 'Household budget',
        contributions: data.contributions.filter((item) => item.month === month),
        target: data.recurringBills
            ? getHouseholdPlan(data, month).planned
            : (data.months.find((item) => item.value === month)?.budgetMinor ?? 0),
    };
}

export type ContributionSummary = ReturnType<typeof getContributionSummary>;
