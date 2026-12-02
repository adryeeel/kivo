import { Button } from '@kivo/ui/primitive/button';
import {
    Card,
    CardTitle,
    CardHeader,
    CardAction,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import type { DashboardData } from '../../../helpers/finance';
import { formatMoney, formatMonth } from '../../../helpers/finance';
import type { getDebtOverview } from '../helpers/get-debt-overview';
import { DebtPaymentBadge } from '../../debts/components/debt-payment-badge';

import { PaymentReminder } from './payment-reminder';

export function DebtOverview({
    data,
    onView,
    summary,
    onReview,
}: {
    data: DashboardData;
    summary: ReturnType<typeof getDebtOverview>;
    onView: () => void;
    onReview: (month: string) => void;
}) {
    const { debtPlan, workspace } = data;
    const { next, total, active, settled, payoffMonth } = summary;
    const money = (amount: number) => formatMoney(amount, workspace);
    const monthLabel = (month: string) => formatMonth(month, workspace.locale);
    const debtLabel = next?.count === 1 ? (next.firstDebtName ?? '1 debt') : `${next?.count} debts`;

    return (
        <section aria-label='Debts'>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2'>Debts</CardTitle>
                    <CardDescription>
                        {active > 0
                            ? `Across ${active} active ${active === 1 ? 'debt' : 'debts'}`
                            : 'No outstanding debts'}
                    </CardDescription>
                    <CardAction className='-mt-1.5 -mr-3'>
                        <Button variant='ghost' onClick={onView}>
                            View debts
                        </Button>
                    </CardAction>
                </CardHeader>
                <CardContent className='flex flex-col gap-4'>
                    <div>
                        <p className='text-muted-foreground text-sm'>Recorded balance</p>
                        <p className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                            {money(total)}
                        </p>
                    </div>
                    {settled && (
                        <div className='border-primary/20 bg-primary/8 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2'>
                            <p className='text-primary font-medium'>All settled for the month</p>
                            <DebtPaymentBadge status='paid' />
                        </div>
                    )}
                    {next && (
                        <PaymentReminder
                            status={next.status}
                            title={
                                next.status === 'overdue'
                                    ? 'Payment overdue'
                                    : next.status === 'due'
                                      ? 'Payment due'
                                      : 'Upcoming payment'
                            }
                            detail={`${monthLabel(next.month)} · ${debtLabel}`}
                            amount={money(next.paymentMinor)}
                            review={{
                                onClick: () => onReview(next.month),
                                label: `Review debt payments for ${monthLabel(next.month)}`,
                            }}
                        />
                    )}
                    {payoffMonth ? (
                        <dl className='flex flex-wrap justify-between gap-x-3 gap-y-2 text-xs tabular-nums [&>div]:flex [&>div]:flex-wrap [&>div]:gap-x-1.5'>
                            <div>
                                <dt className='text-muted-foreground'>Estimated payoff</dt>
                                <dd className='font-medium'>{monthLabel(payoffMonth)}</dd>
                            </div>
                            <div>
                                <dt className='text-muted-foreground'>Plan budget</dt>
                                <dd className='font-medium'>
                                    {money(debtPlan.monthlyBudgetMinor)}/mo
                                </dd>
                            </div>
                        </dl>
                    ) : total > 0 ? (
                        <p className='text-muted-foreground'>
                            Adjust your payoff plan to see payment and payoff estimates.
                        </p>
                    ) : null}
                </CardContent>
            </Card>
        </section>
    );
}
