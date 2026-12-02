import { Button } from '@kivo/ui/primitive/button';
import { Alert, AlertTitle, AlertDescription } from '@kivo/ui/primitive/alert';
import { CircleAlertIcon, CalendarDaysIcon, TriangleAlertIcon } from '@kivo/ui/icons/symbols';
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

export function DebtOverview({
    data,
    onView,
    summary,
}: {
    data: DashboardData;
    summary: ReturnType<typeof getDebtOverview>;
    onView: () => void;
}) {
    const { debtPlan, workspace } = data;
    const { next, total, active, settled, payoffMonth } = summary;
    const overdue = next?.status === 'overdue';
    const due = next?.status === 'due';
    const PaymentIcon = overdue ? TriangleAlertIcon : due ? CircleAlertIcon : CalendarDaysIcon;
    const title = overdue ? 'Payment overdue' : due ? 'Payment due' : 'Upcoming payment';
    const tone = overdue
        ? 'border-destructive/25 bg-destructive/8 text-destructive'
        : due
          ? 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-400/25 dark:bg-amber-400/12 dark:text-amber-100'
          : 'border-border bg-muted/40';
    const money = (amount: number) => formatMoney(amount, workspace);
    const monthLabel = (month: string) => formatMonth(month, workspace.locale);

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
                        <Alert role='note' className={tone}>
                            <PaymentIcon aria-hidden='true' />
                            <AlertTitle className='flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5'>
                                <span>{title}</span>
                                <span className='font-heading text-base font-semibold tabular-nums'>
                                    {money(next.paymentMinor)}
                                </span>
                            </AlertTitle>
                            <AlertDescription
                                className={due || overdue ? '' : 'text-muted-foreground'}
                            >
                                {monthLabel(next.month)} · {next.count} unpaid{' '}
                                {next.count === 1 ? 'payment' : 'payments'}
                            </AlertDescription>
                        </Alert>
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
