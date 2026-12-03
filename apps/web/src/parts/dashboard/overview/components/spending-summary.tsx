import type { Route } from 'next';
import { formatMoney } from '@dashboard/finance';
import type { DashboardData } from '@dashboard/finance';
import { DashboardButtonLink } from '@dashboard/navigation';
import type { getMonthlySpending } from '@dashboard/helpers/monthly-spending';
import { SpendingChangeBadge } from '@dashboard/insights/components/spending-change-badge';

import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';
import {
    Card,
    CardTitle,
    CardHeader,
    CardAction,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

interface Props {
    data: DashboardData;
    spending: ReturnType<typeof getMonthlySpending>;
    budgetHref: Route;
}

export function SpendingSummary({ data, spending, budgetHref }: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const { total, budget, yourShare, remaining, budgetSpent, previousTotal, householdPlan } =
        spending;

    return (
        <section aria-label='Monthly spending' className='min-w-0'>
            <Card variant='outline'>
                <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
                    <div className='flex min-w-0 flex-1 basis-48 flex-col gap-1'>
                        <CardTitle as='h2'>
                            {isPersonal ? 'Total spending this month' : 'Spent this month'}
                        </CardTitle>
                        {isPersonal && (
                            <CardDescription>Private expenses + your family share</CardDescription>
                        )}
                    </div>
                    <CardAction className='-mt-1.5 -mr-3 max-w-full'>
                        <DashboardButtonLink
                            variant='ghost'
                            className='max-w-full whitespace-normal'
                            href={budgetHref}
                        >
                            {isPersonal ? 'View budget' : 'View expenses'}
                        </DashboardButtonLink>
                    </CardAction>
                </CardHeader>
                <CardContent className='flex flex-col gap-7'>
                    <dl className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] items-start gap-4'>
                        <div className='flex min-w-0 flex-col gap-2'>
                            <dt className='sr-only'>Spent</dt>
                            <dd className='flex flex-wrap items-center gap-x-3 gap-y-2'>
                                <span className='font-heading text-[clamp(1.75rem,7vw,2.75rem)] font-semibold tracking-tight tabular-nums'>
                                    {money(budgetSpent)}
                                </span>
                                {!isPersonal && (
                                    <SpendingChangeBadge
                                        current={total}
                                        previous={previousTotal}
                                        comparisonPeriod='last month'
                                    />
                                )}
                            </dd>
                        </div>
                        <div className='flex min-w-0 flex-col gap-2 min-[480px]:text-right'>
                            <dt className='text-muted-foreground text-sm'>
                                {householdPlan
                                    ? 'Bills still due'
                                    : budget > 0
                                      ? remaining < 0
                                          ? 'Over budget'
                                          : 'Budget remaining'
                                      : 'Monthly budget'}
                            </dt>
                            <dd className='font-heading text-2xl font-medium tracking-tight tabular-nums'>
                                {householdPlan
                                    ? money(householdPlan.due)
                                    : budget > 0
                                      ? money(Math.abs(remaining))
                                      : 'Not set'}
                            </dd>
                            {!householdPlan && budget > 0 && (
                                <dd className='text-muted-foreground text-sm'>
                                    of {money(budget)} planned
                                </dd>
                            )}
                        </div>
                    </dl>
                    {!householdPlan && budget > 0 && (
                        <Progress value={Math.min(budgetSpent, budget)} max={budget}>
                            <ProgressLabel>Monthly budget</ProgressLabel>
                            <ProgressValue>
                                {() => `${Math.round((budgetSpent / budget) * 100)}% used`}
                            </ProgressValue>
                        </Progress>
                    )}
                    <dl className='flex flex-col gap-3 border-t pt-4 text-sm'>
                        {householdPlan && (
                            <>
                                <div className='flex flex-wrap justify-between gap-2'>
                                    <dt className='text-muted-foreground'>Bills paid</dt>
                                    <dd className='flex flex-col items-end gap-0.5 text-right tabular-nums'>
                                        <span className='font-semibold'>
                                            {money(householdPlan.paid)}
                                        </span>
                                        <span className='text-muted-foreground text-xs'>
                                            {money(householdPlan.planned)} planned
                                        </span>
                                    </dd>
                                </div>
                                <div className='flex flex-wrap justify-between gap-2'>
                                    <dt className='text-muted-foreground'>One-off expenses</dt>
                                    <dd className='font-medium tabular-nums'>
                                        {money(householdPlan.oneOff)}
                                    </dd>
                                </div>
                            </>
                        )}
                        {isPersonal && (
                            <div className='flex flex-wrap justify-between gap-2'>
                                <dt className='text-muted-foreground'>Private spending</dt>
                                <dd className='font-medium tabular-nums'>{money(total)}</dd>
                            </div>
                        )}
                        <div className='flex flex-wrap justify-between gap-2'>
                            <dt className='text-muted-foreground'>
                                {isPersonal ? 'Your family share' : 'Your share this month'}
                            </dt>
                            <dd className='font-medium tabular-nums'>{money(yourShare)}</dd>
                        </div>
                    </dl>
                </CardContent>
            </Card>
        </section>
    );
}
