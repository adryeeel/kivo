import { useRef, useState } from 'react';

import { Badge } from '@kivo/ui/primitive/badge';
import { Button } from '@kivo/ui/primitive/button';
import { Card, CardTitle, CardHeader, CardContent } from '@kivo/ui/primitive/card';
import {
    Collapsible,
    CollapsibleTrigger,
    CollapsibleContent,
} from '@kivo/ui/primitive/collapsible';

import type { Debt, DebtMonth } from '../helpers/debt';
import type { useDebtPlan } from '../hooks/use-debt-plan';
import { debtMonth, paymentStatus } from '../helpers/debt';

type PlanState = ReturnType<typeof useDebtPlan>;

const lanes = [
    { label: 'Overdue', status: 'overdue', variant: 'destructive', empty: 'No overdue payments' },
    { label: 'Due', status: 'due', variant: 'default', empty: 'Nothing due this month' },
    { label: 'Upcoming', status: 'upcoming', variant: 'outline', empty: 'No upcoming payments' },
    { label: 'Paid', status: 'paid', variant: 'secondary', empty: 'No payments marked paid' },
] as const;

const lanePageSize = 3;

interface Props {
    asOf: string;
    debts: Debt[];
    planState: PlanState;
    onEditPlan: React.MouseEventHandler<HTMLButtonElement>;
}

export function RepaymentSchedule({ asOf, debts, planState, onEditPlan }: Props) {
    const { total, money, payoff, projection, paidMonths, planMessage } = planState;
    const [notice, setNotice] = useState('');
    const [currentMonth] = useState(() => new Date().toISOString().slice(0, 7));

    if (projection?.status !== 'paid-off' || total === 0) {
        return (
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2'>Payment board</CardTitle>
                </CardHeader>
                <CardContent className='flex flex-col items-start gap-3'>
                    <p className='text-muted-foreground text-sm'>
                        {total > 0
                            ? planMessage || 'Set a monthly budget to see planned payments here.'
                            : 'Add a debt with an outstanding balance to start a schedule.'}
                    </p>
                    {total > 0 && (
                        <Button
                            size='sm'
                            variant='outline'
                            aria-haspopup='dialog'
                            onClick={onEditPlan}
                        >
                            Review payoff plan
                        </Button>
                    )}
                </CardContent>
            </Card>
        );
    }

    const paymentsByStatus: Record<ReturnType<typeof paymentStatus>, DebtMonth[]> = {
        due: [],
        paid: [],
        overdue: [],
        upcoming: [],
    };
    for (const payment of projection.months) {
        const status = paymentStatus(debtMonth(asOf, payment.month), currentMonth, paidMonths);
        paymentsByStatus[status].push(payment);
    }

    const debtNames = new Map(debts.map(({ id, name }) => [id, name]));
    const togglePayment = (month: number, paid: boolean) => {
        planState.togglePaid(debtMonth(asOf, month));
        setNotice(
            paid
                ? `${planState.monthLabel(month)} marked unpaid.`
                : `${planState.monthLabel(month)} marked paid.`,
        );
    };

    return (
        <section aria-label='Payment board' className='@container flex min-w-0 flex-col gap-4'>
            <div className='flex flex-wrap items-start justify-between gap-3'>
                <div className='flex min-w-0 flex-col gap-1'>
                    <h2 className='font-heading text-lg font-semibold'>Payment board</h2>
                    <p className='text-muted-foreground text-sm'>
                        Amounts are projected. Paid status is tracked for this demo.
                    </p>
                </div>
                <div className='bg-primary/5 border-primary/20 rounded-lg border px-3 py-2 text-sm'>
                    <span className='text-muted-foreground'>Estimated debt-free</span>{' '}
                    <strong className='font-medium'>{payoff}</strong>
                    <span className='text-muted-foreground block tabular-nums'>
                        {money(projection.totalPaidMinor)} projected total
                    </span>
                </div>
            </div>
            <output className='sr-only' aria-live='polite'>
                {notice}
            </output>
            <div className='grid min-w-0 items-start gap-3 @xl:grid-cols-2 @5xl:grid-cols-4'>
                {lanes.map((lane) => (
                    <PaymentLane
                        key={lane.status}
                        lane={lane}
                        payments={paymentsByStatus[lane.status]}
                        debtNames={debtNames}
                        planState={planState}
                        onToggle={togglePayment}
                    />
                ))}
            </div>
        </section>
    );
}

interface LaneProps {
    lane: (typeof lanes)[number];
    payments: DebtMonth[];
    debtNames: Map<string, string>;
    planState: PlanState;
    onToggle: (month: number, paid: boolean) => void;
}

function PaymentLane({ lane, payments, onToggle, debtNames, planState }: LaneProps) {
    const [visibleCount, setVisibleCount] = useState(lanePageSize);
    const heading = useRef<HTMLHeadingElement>(null);
    const { money, monthLabel, projection } = planState;
    const paid = lane.status === 'paid';
    const action = paid ? 'Mark unpaid' : 'Mark paid';
    const ordered = paid ? payments.toReversed() : payments;
    const remaining = payments.length - visibleCount;

    return (
        <section
            aria-label={lane.label}
            className='bg-muted/45 flex min-w-0 flex-col gap-3 rounded-xl border p-3'
        >
            <div className='flex flex-wrap items-center justify-between gap-2'>
                <h3
                    ref={heading}
                    tabIndex={-1}
                    className='flex items-center gap-2 text-sm font-semibold'
                >
                    <Badge variant={lane.variant} className='text-sm'>
                        {lane.label}
                    </Badge>
                    <span className='text-muted-foreground font-medium tabular-nums'>
                        {payments.length}
                    </span>
                </h3>
                {payments.length > 0 && (
                    <span className='text-muted-foreground text-sm tabular-nums'>
                        {money(payments.reduce((sum, payment) => sum + payment.paymentMinor, 0))}
                    </span>
                )}
            </div>
            {payments.length === 0 && (
                <p className='text-muted-foreground rounded-lg border border-dashed px-3 py-4 text-sm'>
                    {lane.empty}
                </p>
            )}
            {ordered.slice(0, visibleCount).map((payment) => {
                const label = monthLabel(payment.month);
                return (
                    <Card
                        key={payment.month}
                        size='sm'
                        variant='outline'
                        className='min-w-0 gap-2 py-3'
                    >
                        <CardHeader className='gap-1 px-3'>
                            <CardTitle as='h4' className='text-sm wrap-anywhere'>
                                {label}
                            </CardTitle>
                            <p className='font-heading text-xl font-semibold wrap-anywhere tabular-nums'>
                                {money(payment.paymentMinor)}
                            </p>
                            <p className='text-muted-foreground text-sm'>
                                {payment.month === projection?.months.length
                                    ? 'Final payment'
                                    : `${money(payment.balanceMinor)} projected remaining`}
                            </p>
                        </CardHeader>
                        <CardContent className='px-3'>
                            <Collapsible className='border-t'>
                                <CollapsibleTrigger
                                    aria-label={`Payment breakdown for ${label}`}
                                    className='py-2 text-sm'
                                >
                                    Breakdown
                                </CollapsibleTrigger>
                                <CollapsibleContent className='bg-muted/60 mb-2 flex flex-col gap-3 rounded-lg p-2 text-sm'>
                                    <dl className='grid gap-1 tabular-nums'>
                                        <div className='flex flex-wrap justify-between gap-x-2'>
                                            <dt className='text-muted-foreground'>Principal</dt>
                                            <dd>
                                                {money(
                                                    payment.paymentMinor - payment.interestMinor,
                                                )}
                                            </dd>
                                        </div>
                                        <div className='flex flex-wrap justify-between gap-x-2'>
                                            <dt className='text-muted-foreground'>Interest</dt>
                                            <dd>{money(payment.interestMinor)}</dd>
                                        </div>
                                    </dl>
                                    <div className='border-t pt-2'>
                                        <p className='mb-1 font-medium'>Payment by debt</p>
                                        <dl className='flex flex-col gap-1'>
                                            {payment.payments.map((item) => (
                                                <div
                                                    key={item.debtId}
                                                    className='flex flex-wrap justify-between gap-x-2'
                                                >
                                                    <dt className='text-muted-foreground min-w-0 wrap-anywhere'>
                                                        {debtNames.get(item.debtId)}
                                                    </dt>
                                                    <dd className='tabular-nums'>
                                                        {money(item.paymentMinor)}
                                                    </dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </div>
                                </CollapsibleContent>
                            </Collapsible>
                            <Button
                                size='sm'
                                variant='outline'
                                className='w-full pointer-coarse:min-h-11'
                                aria-label={`${action} for ${label}`}
                                onClick={() => {
                                    heading.current?.focus();
                                    onToggle(payment.month, paid);
                                }}
                            >
                                {action}
                            </Button>
                        </CardContent>
                    </Card>
                );
            })}
            {remaining > 0 && (
                <Button
                    size='sm'
                    variant='ghost'
                    aria-label={`Show ${Math.min(remaining, lanePageSize)} more ${lane.label.toLowerCase()} payments`}
                    onClick={() => setVisibleCount(visibleCount + lanePageSize)}
                >
                    Show {Math.min(remaining, lanePageSize)} more
                </Button>
            )}
        </section>
    );
}
