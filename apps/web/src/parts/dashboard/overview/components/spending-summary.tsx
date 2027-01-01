import type { Route } from 'next';
import { formatMoney } from '@dashboard/utils/money';
import type { DashboardData } from '@dashboard/model';
import { SpendingChangeBadge } from '@dashboard/insights';
import { DashboardButtonLink } from '@dashboard/navigation';
import type { getMonthlySpending } from '@dashboard/helpers/monthly-spending';

import { ArrowRightIcon } from '@kivo/ui/icons/symbols';
import { Card, CardTitle, CardContent } from '@kivo/ui/primitive/card';
import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';

import styles from './spending-summary.module.css';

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

    const metrics = householdPlan
        ? [
              {
                  label: 'Bills paid',
                  amount: money(householdPlan.paid),
                  note: money(householdPlan.planned) + ' planned',
              },
              { label: 'Bills still due', amount: money(householdPlan.due) },
              { label: 'One-off expenses', amount: money(householdPlan.oneOff) },
          ]
        : [
              ...(isPersonal ? [{ amount: money(total), label: 'Private spending' }] : []),
              {
                  amount: budget > 0 ? money(Math.abs(remaining)) : 'Not set',
                  note: budget > 0 ? 'of ' + money(budget) + ' planned' : undefined,
                  label:
                      budget > 0
                          ? remaining < 0
                              ? 'Over budget'
                              : 'Budget remaining'
                          : 'Monthly budget',
              },
          ];

    metrics.push({
        amount: money(yourShare),
        label: isPersonal ? 'Your family share' : 'Your share this month',
    });

    return (
        <section aria-label='Monthly spending' className='min-w-0'>
            <Card
                variant='outline'
                className='@container gap-5 pt-0 pb-5 [--card-spacing:--spacing(5)]'
            >
                <div className={styles.banner}>
                    <div className='flex flex-wrap items-center justify-between gap-2'>
                        <CardTitle as='h2'>
                            {isPersonal ? 'Total spending this month' : 'Spent this month'}
                        </CardTitle>
                        <DashboardButtonLink
                            variant='ghost'
                            className='max-w-full rounded-full bg-[#092f29]/75 text-xs whitespace-normal text-white hover:bg-[#092f29] hover:text-white'
                            href={budgetHref}
                        >
                            {isPersonal ? 'View budget' : 'View expenses'}{' '}
                            <ArrowRightIcon aria-hidden='true' />
                        </DashboardButtonLink>
                    </div>
                    <div className='mt-3 flex flex-wrap items-center gap-x-3 gap-y-2'>
                        <span className='font-heading text-4xl font-bold tracking-tight tabular-nums @sm:text-5xl'>
                            {money(budgetSpent)}
                        </span>
                        {!isPersonal && previousTotal > 0 && (
                            <span className='flex items-center gap-2 text-xs'>
                                <SpendingChangeBadge
                                    current={total}
                                    previous={previousTotal}
                                    comparisonPeriod='last month'
                                    inverse
                                />
                                <span aria-hidden='true'>vs last month</span>
                            </span>
                        )}
                    </div>
                    {isPersonal && (
                        <p className='mt-2 text-sm'>Private expenses + your family share</p>
                    )}
                </div>
                <CardContent className='flex flex-col gap-5'>
                    {!householdPlan && budget > 0 && (
                        <Progress value={Math.min(budgetSpent, budget)} max={budget}>
                            <ProgressLabel>Monthly budget</ProgressLabel>
                            <ProgressValue>
                                {() => `${Math.round((budgetSpent / budget) * 100)}% used`}
                            </ProgressValue>
                        </Progress>
                    )}
                    <dl className='grid grid-cols-2 gap-4 @[34rem]:auto-cols-fr @[34rem]:grid-flow-col @[34rem]:grid-cols-none'>
                        {metrics.map(({ note, label, amount }) => (
                            <div
                                key={label}
                                className='min-w-0 @[34rem]:not-first:border-l @[34rem]:not-first:pl-4'
                            >
                                <dt className='text-muted-foreground text-[0.8125rem]'>{label}</dt>
                                <dd className='font-heading mt-1 text-xl font-bold tracking-tight tabular-nums'>
                                    {amount}
                                </dd>
                                {note && (
                                    <dd className='text-muted-foreground mt-1 text-xs'>{note}</dd>
                                )}
                            </div>
                        ))}
                    </dl>
                </CardContent>
            </Card>
        </section>
    );
}
