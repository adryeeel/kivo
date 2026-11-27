import { useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { PencilIcon, LandmarkIcon, CreditCardIcon } from '@kivo/ui/icons/symbols';
import { Empty, EmptyTitle, EmptyHeader, EmptyDescription } from '@kivo/ui/primitive/empty';
import {
    Field,
    FieldLabel,
    FieldGroup,
    FieldError,
    FieldDescription,
} from '@kivo/ui/primitive/field';
import {
    Card,
    CardTitle,
    CardHeader,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';
import {
    Select,
    SelectItem,
    SelectValue,
    SelectGroup,
    SelectTrigger,
    SelectContent,
} from '@kivo/ui/primitive/select';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';
import {
    Area,
    XAxis,
    YAxis,
    AreaChart,
    ChartTooltip,
    ChartContainer,
    ChartTooltipContent,
} from '@kivo/ui/primitive/chart';

import type { Debt, DebtPlan } from '../helpers/debt';
import type { DashboardData } from '../helpers/finance';
import { formatMoney, formatMonth, parseAmount } from '../helpers/finance';
import { debtMonth, projectDebt, paymentForTerm, monthlyInterest } from '../helpers/debt';

import { DebtEditor } from './debt-editor';

interface Props {
    data: DashboardData;
    onSave: (debt: Debt) => void;
    onPlanChange: (plan: DebtPlan) => void;
}

export function DebtOverview({ data, onView }: { data: DashboardData; onView: () => void }) {
    const total = data.debts.reduce((sum, debt) => sum + debt.balanceMinor, 0);
    const projection = total > 0 ? projectDebt(data.debts, data.debtPlan) : null;

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle>
                    <h2>Your way to debt-free</h2>
                </CardTitle>
                <CardDescription>Personal borrowing · Only you</CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-3'>
                <p className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                    {formatMoney(total, data.workspace)}
                </p>
                <p className='text-muted-foreground text-sm'>
                    Outstanding across {data.debts.filter((debt) => debt.balanceMinor > 0).length}{' '}
                    debts
                </p>
                {projection?.status === 'paid-off' && (
                    <p className='text-sm leading-6'>
                        Estimated payoff in{' '}
                        <span className='font-medium'>
                            {formatMonth(
                                debtMonth(data.asOf, projection.months.length),
                                data.workspace.locale,
                            )}
                        </span>{' '}
                        at {formatMoney(data.debtPlan.monthlyBudgetMinor, data.workspace)} / month.
                    </p>
                )}
            </CardContent>
            <CardFooter>
                <Button size='sm' variant='outline' onClick={onView}>
                    View payoff plan
                </Button>
            </CardFooter>
        </Card>
    );
}

export function Debts({ data, onSave, onPlanChange }: Props) {
    const [editing, setEditing] = useState<Debt>();
    const [editorOpen, setEditorOpen] = useState(false);
    const [scheduleOpen, setScheduleOpen] = useState(false);
    const [assumptionsOpen, setAssumptionsOpen] = useState(false);
    const [schedulePage, setSchedulePage] = useState(0);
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
    const monthLabel = (number: number) =>
        formatMonth(debtMonth(data.asOf, number), data.workspace.locale);
    const payoff = ready ? monthLabel(projection.months.length) : 'Review your plan';
    const firstMonth = projection?.months[0];
    const planMessage =
        budget === null
            ? 'Enter a monthly amount using a decimal point.'
            : projection?.status === 'below-minimum'
              ? `This budget is below the ${money(minimum)} required for today’s minimum payments.`
              : projection?.status === 'not-decreasing'
                ? 'This payment does not cover estimated interest. Increase the monthly amount to reduce what you owe.'
                : projection?.status === 'over-horizon'
                  ? 'This plan does not clear the debt within 50 years. Increase the monthly amount or review the rates.'
                  : '';
    const updateBudget = (amount: number) => {
        setBudgetInput((amount / 100).toFixed(2));
        onPlanChange({ ...data.debtPlan, monthlyBudgetMinor: amount });
        setSchedulePage(0);
    };

    return (
        <>
            <div className='flex min-w-0 flex-col gap-5'>
                {total > 0 ? (
                    <>
                        <dl className='bg-card grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-x-6 gap-y-5 rounded-xl border p-5 lg:grid-cols-3'>
                            <div className='flex flex-col gap-2'>
                                <dt className='text-muted-foreground text-sm'>Total outstanding</dt>
                                <dd className='font-heading text-2xl font-semibold tracking-tight tabular-nums'>
                                    {money(total)}
                                </dd>
                                <dd className='text-muted-foreground text-sm'>
                                    {active.length} active debts
                                </dd>
                            </div>
                            <div className='flex flex-col gap-2'>
                                <dt className='text-muted-foreground text-sm'>
                                    Estimated debt-free
                                </dt>
                                <dd className='font-heading text-2xl font-semibold tracking-tight'>
                                    {payoff}
                                </dd>
                                <dd className='text-muted-foreground text-sm'>
                                    {ready
                                        ? `${projection.months.length} monthly payments`
                                        : 'A payoff date needs a workable plan'}
                                </dd>
                            </div>
                            <div className='col-span-full flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-t pt-4 sm:col-span-1 sm:flex-col sm:items-start sm:justify-start sm:gap-2 sm:border-0 sm:pt-0'>
                                <dt className='text-muted-foreground text-sm'>Interest ahead</dt>
                                <dd className='font-heading text-2xl font-semibold tracking-tight tabular-nums'>
                                    {ready ? money(projection.totalInterestMinor) : '—'}
                                </dd>
                                <dd className='text-muted-foreground text-sm'>Fees excluded</dd>
                            </div>
                        </dl>
                        <div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]'>
                            <Card
                                size='sm'
                                variant='outline'
                                className='xl:col-start-2 xl:row-start-1'
                            >
                                <CardHeader>
                                    <CardTitle>
                                        <h2>Build your payoff plan</h2>
                                    </CardTitle>
                                    <CardDescription>
                                        Choose a monthly commitment you can sustain.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className='flex flex-col gap-5'>
                                    <FieldGroup className='gap-4'>
                                        <Field data-invalid={!!planMessage || undefined}>
                                            <FieldLabel htmlFor='debt-budget'>
                                                Monthly debt budget (EUR)
                                            </FieldLabel>
                                            <Input
                                                id='debt-budget'
                                                inputMode='decimal'
                                                value={budgetInput}
                                                aria-describedby='debt-budget-help'
                                                aria-invalid={!!planMessage || undefined}
                                                onChange={(event) => {
                                                    setBudgetInput(event.target.value);
                                                    setSchedulePage(0);
                                                    const amount = parseAmount(event.target.value);
                                                    if (amount !== null)
                                                        onPlanChange({
                                                            ...data.debtPlan,
                                                            monthlyBudgetMinor: amount,
                                                        });
                                                }}
                                            />
                                            <FieldDescription id='debt-budget-help'>
                                                Today’s minimums: {money(minimum)} / month.
                                            </FieldDescription>
                                            {planMessage && <FieldError>{planMessage}</FieldError>}
                                        </Field>
                                        <Field>
                                            <FieldLabel htmlFor='debt-strategy'>
                                                Repayment order
                                            </FieldLabel>
                                            <Select
                                                value={plan.strategy}
                                                onValueChange={(value) => {
                                                    if (
                                                        value === 'avalanche' ||
                                                        value === 'snowball'
                                                    ) {
                                                        onPlanChange({
                                                            ...data.debtPlan,
                                                            strategy: value,
                                                        });
                                                        setSchedulePage(0);
                                                    }
                                                }}
                                                items={[
                                                    {
                                                        value: 'avalanche',
                                                        label: 'Highest interest first',
                                                    },
                                                    {
                                                        value: 'snowball',
                                                        label: 'Smallest balance first',
                                                    },
                                                ]}
                                            >
                                                <SelectTrigger
                                                    id='debt-strategy'
                                                    size='sm'
                                                    className='w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal'
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectItem value='avalanche'>
                                                            Highest interest first
                                                        </SelectItem>
                                                        <SelectItem value='snowball'>
                                                            Smallest balance first
                                                        </SelectItem>
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                            <FieldDescription>
                                                {plan.strategy === 'avalanche'
                                                    ? 'Avalanche: minimums first, then extra toward the highest rate.'
                                                    : 'Snowball: minimums first, then extra toward the smallest balance.'}{' '}
                                                Freed-up payments roll into the next debt.
                                            </FieldDescription>
                                        </Field>
                                    </FieldGroup>
                                    <div className='flex flex-col gap-3 border-t pt-4'>
                                        <Field>
                                            <FieldLabel htmlFor='debt-target'>
                                                Want a target instead?
                                            </FieldLabel>
                                            <Select
                                                value={String(targetMonths)}
                                                onValueChange={(value) => {
                                                    if (value) setTargetMonths(Number(value));
                                                }}
                                                items={[6, 12, 18, 24, 36, 60].map((value) => ({
                                                    value: String(value),
                                                    label: `Debt-free within ${value} months`,
                                                }))}
                                            >
                                                <SelectTrigger
                                                    id='debt-target'
                                                    size='sm'
                                                    className='w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal'
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        {[6, 12, 18, 24, 36, 60].map((value) => (
                                                            <SelectItem
                                                                key={value}
                                                                value={String(value)}
                                                            >
                                                                Debt-free within {value} months
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </Field>
                                        <p className='text-muted-foreground text-sm leading-6'>
                                            Estimated monthly amount:{' '}
                                            <span className='text-foreground font-medium tabular-nums'>
                                                {money(required)}
                                            </span>
                                            , including today’s minimums.
                                        </p>
                                        <Button
                                            size='sm'
                                            variant='outline'
                                            className='w-full whitespace-normal'
                                            disabled={required > 1000000000}
                                            onClick={() => updateBudget(required)}
                                        >
                                            Use this monthly amount
                                        </Button>
                                        {required > 1000000000 && (
                                            <p className='text-muted-foreground text-sm'>
                                                Choose a longer term; this amount exceeds the
                                                preview input limit.
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                            <Card
                                size='sm'
                                variant='outline'
                                className='xl:col-start-1 xl:row-start-1'
                            >
                                <CardHeader>
                                    <CardTitle>
                                        <h2>Your path to zero</h2>
                                    </CardTitle>
                                    <CardDescription>
                                        Fixed rates from{' '}
                                        {formatMonth(data.asOf.slice(0, 7), data.workspace.locale)}.
                                        First payment: {monthLabel(1)}.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className='flex flex-col gap-5'>
                                    {ready ? (
                                        <>
                                            <figure aria-label='Estimated debt balance after each payment'>
                                                <ChartContainer
                                                    key={`${budget}-${plan.strategy}`}
                                                    config={{
                                                        remaining: {
                                                            label: 'Remaining debt',
                                                            color: 'var(--primary)',
                                                        },
                                                    }}
                                                    className='h-40 w-full sm:h-48'
                                                >
                                                    <AreaChart
                                                        accessibilityLayer
                                                        aria-label='Debt payoff'
                                                        data={[
                                                            { label: 'Now', remaining: total },
                                                            ...projection.months.map((item) => ({
                                                                remaining: item.balanceMinor,
                                                                label: monthLabel(item.month),
                                                            })),
                                                        ]}
                                                        margin={{
                                                            top: 8,
                                                            left: 8,
                                                            right: 8,
                                                            bottom: 8,
                                                        }}
                                                        style={{ touchAction: 'pan-y pinch-zoom' }}
                                                    >
                                                        <XAxis dataKey='label' hide />
                                                        <YAxis hide domain={[0, 'auto']} />
                                                        <ChartTooltip
                                                            isAnimationActive={false}
                                                            content={
                                                                <ChartTooltipContent
                                                                    formatter={(value) => (
                                                                        <>
                                                                            <span className='text-muted-foreground'>
                                                                                Remaining debt
                                                                            </span>
                                                                            <span className='ml-auto font-medium tabular-nums'>
                                                                                {money(
                                                                                    Number(value),
                                                                                )}
                                                                            </span>
                                                                        </>
                                                                    )}
                                                                />
                                                            }
                                                        />
                                                        <Area
                                                            type='linear'
                                                            dataKey='remaining'
                                                            stroke='var(--color-remaining)'
                                                            strokeWidth={2}
                                                            fill='var(--color-remaining)'
                                                            fillOpacity={0.1}
                                                            isAnimationActive={false}
                                                        />
                                                    </AreaChart>
                                                </ChartContainer>
                                                <div
                                                    aria-hidden='true'
                                                    className='text-muted-foreground mt-1 flex flex-wrap justify-between gap-2 text-sm'
                                                >
                                                    <span>Now</span>
                                                    <span>{payoff}</span>
                                                </div>
                                                <figcaption className='text-muted-foreground mt-3 text-sm'>
                                                    <span className='hidden [@media(hover:none)]:inline'>
                                                        Swipe across to explore.
                                                    </span>
                                                    <span className='[@media(hover:none)]:hidden'>
                                                        Hover to explore. Use arrow keys when
                                                        focused.
                                                    </span>
                                                </figcaption>
                                            </figure>
                                            <dl className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-4 border-t pt-4'>
                                                <div className='flex flex-col gap-1.5'>
                                                    <dt className='text-muted-foreground text-sm'>
                                                        Next principal
                                                    </dt>
                                                    <dd className='font-medium tabular-nums'>
                                                        {money(
                                                            firstMonth!.paymentMinor -
                                                                firstMonth!.interestMinor,
                                                        )}
                                                    </dd>
                                                </div>
                                                <div className='flex flex-col gap-1.5'>
                                                    <dt className='text-muted-foreground text-sm'>
                                                        Next interest
                                                    </dt>
                                                    <dd className='font-medium tabular-nums'>
                                                        {money(firstMonth!.interestMinor)}
                                                    </dd>
                                                </div>
                                                <div className='flex flex-col gap-1.5'>
                                                    <dt className='text-muted-foreground text-sm'>
                                                        Estimated total paid
                                                    </dt>
                                                    <dd className='font-medium tabular-nums'>
                                                        {money(projection.totalPaidMinor)}
                                                    </dd>
                                                </div>
                                            </dl>
                                        </>
                                    ) : (
                                        <Empty>
                                            <EmptyHeader>
                                                <EmptyTitle>Let’s make the numbers work</EmptyTitle>
                                                <EmptyDescription>
                                                    Adjust your monthly amount to see a payoff date
                                                    and repayment schedule.
                                                </EmptyDescription>
                                            </EmptyHeader>
                                        </Empty>
                                    )}
                                </CardContent>
                                <CardFooter className='flex flex-wrap gap-2'>
                                    <Button
                                        size='sm'
                                        variant='outline'
                                        disabled={!ready}
                                        onClick={() => {
                                            setSchedulePage(0);
                                            setScheduleOpen(true);
                                        }}
                                    >
                                        View monthly schedule
                                    </Button>
                                    <Button
                                        size='sm'
                                        variant='ghost'
                                        onClick={() => setAssumptionsOpen(true)}
                                    >
                                        How estimates work
                                    </Button>
                                </CardFooter>
                            </Card>
                        </div>
                    </>
                ) : (
                    <Card size='sm' variant='outline'>
                        <CardContent>
                            <Empty>
                                <EmptyHeader>
                                    <EmptyTitle>
                                        {data.debts.length > 0
                                            ? 'All tracked debts are paid off'
                                            : 'A clearer view of what you owe'}
                                    </EmptyTitle>
                                    <EmptyDescription>
                                        Add a personal loan, credit card, or instalment plan to
                                        estimate a way to debt-free.
                                    </EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        </CardContent>
                    </Card>
                )}
                <Card size='sm' variant='outline'>
                    <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-3'>
                        <div className='flex flex-col gap-1'>
                            <CardTitle>
                                <h2>Your debts</h2>
                            </CardTitle>
                            <CardDescription>
                                Current balances from your statements, separate from family
                                settlements.
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <ul className='divide-y'>
                            {data.debts.map((debt) => {
                                const Icon =
                                    debt.kind === 'credit-card' ? CreditCardIcon : LandmarkIcon;
                                const allocation = firstMonth?.payments.find(
                                    (item) => item.debtId === debt.id,
                                );
                                return (
                                    <li
                                        key={debt.id}
                                        className='flex flex-col gap-4 py-4 first:pt-0 last:pb-0'
                                    >
                                        <div className='flex min-w-0 items-start gap-3'>
                                            <span className='bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg'>
                                                <Icon className='size-4' aria-hidden='true' />
                                            </span>
                                            <div className='flex min-w-0 flex-1 flex-col gap-1'>
                                                <h3 className='text-sm font-medium'>{debt.name}</h3>
                                                <p className='text-muted-foreground text-sm'>
                                                    {debt.kind === 'credit-card'
                                                        ? 'Credit card'
                                                        : debt.kind === 'loan'
                                                          ? 'Personal loan'
                                                          : 'Instalment plan'}{' '}
                                                    · {debt.annualRateBps / 100}% annual interest
                                                </p>
                                            </div>
                                            <Button
                                                size='icon-sm'
                                                variant='ghost'
                                                aria-label={`Update ${debt.name}`}
                                                onClick={() => {
                                                    setEditing(debt);
                                                    setEditorOpen(true);
                                                }}
                                            >
                                                <PencilIcon aria-hidden='true' />
                                            </Button>
                                        </div>
                                        <dl className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-4 sm:pl-12'>
                                            <div className='flex flex-col gap-1'>
                                                <dt className='text-muted-foreground text-sm'>
                                                    Outstanding
                                                </dt>
                                                <dd className='font-heading text-xl font-semibold tabular-nums'>
                                                    {money(debt.balanceMinor)}
                                                </dd>
                                            </div>
                                            <div className='flex flex-col gap-1'>
                                                <dt className='text-muted-foreground text-sm'>
                                                    Monthly minimum
                                                </dt>
                                                <dd className='text-sm font-medium tabular-nums'>
                                                    {debt.balanceMinor > 0
                                                        ? money(
                                                              Math.min(
                                                                  debt.minimumPaymentMinor,
                                                                  debt.balanceMinor +
                                                                      monthlyInterest(
                                                                          debt.balanceMinor,
                                                                          debt.annualRateBps,
                                                                      ),
                                                              ),
                                                          )
                                                        : 'Paid off'}
                                                </dd>
                                            </div>
                                            <div className='flex flex-col gap-1'>
                                                <dt className='text-muted-foreground text-sm'>
                                                    Next payment
                                                </dt>
                                                <dd className='text-sm font-medium tabular-nums'>
                                                    {ready && allocation
                                                        ? money(allocation.paymentMinor)
                                                        : '—'}
                                                </dd>
                                            </div>
                                        </dl>
                                        {debt.balanceMinor > 0 &&
                                            debt.minimumPaymentMinor <=
                                                monthlyInterest(
                                                    debt.balanceMinor,
                                                    debt.annualRateBps,
                                                ) && (
                                                <p className='text-destructive text-sm leading-6'>
                                                    The minimum alone does not reduce this balance
                                                    under the estimate.
                                                </p>
                                            )}
                                    </li>
                                );
                            })}
                        </ul>
                        {data.debts.length >= 50 && (
                            <p className='text-muted-foreground mt-4 text-sm'>
                                The preview supports up to 50 tracked debts.
                            </p>
                        )}
                    </CardContent>
                </Card>
                <p className='text-muted-foreground text-sm leading-6'>
                    Planning estimates, not lender statements. Your monthly commitment is separate
                    from expense budgets; Kivo has not checked it against your income.{' '}
                    <button
                        type='button'
                        className='text-foreground focus-visible:outline-ring underline underline-offset-4'
                        onClick={() => setAssumptionsOpen(true)}
                    >
                        Review assumptions
                    </button>
                    .
                </p>
            </div>
            <DebtEditor
                key={editing?.id ?? 'new'}
                debt={editing}
                open={editorOpen}
                onOpenChange={setEditorOpen}
                onSave={onSave}
            />
            <Dialog open={assumptionsOpen} onOpenChange={setAssumptionsOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>How estimates work</DialogTitle>
                        <DialogDescription>
                            For each simulated month, interest is the opening balance × nominal
                            annual rate ÷ 12, rounded to cents. Payments happen at month-end.
                        </DialogDescription>
                    </DialogHeader>
                    <div className='text-muted-foreground flex flex-col gap-3 text-sm leading-6'>
                        <p>
                            Minimums are paid on every active debt. Extra money follows your
                            selected order, rolling into the next debt as soon as one is cleared.
                        </p>
                        <p>
                            Rates and minimum amounts stay fixed. The estimate excludes new
                            spending, fees, insurance, taxes, promotional-rate expiry, and
                            early-repayment charges.
                        </p>
                        <p>
                            Credit cards often use daily balances and lender-specific minimums.
                            Actual statements can differ. Updating a balance replaces the sample
                            snapshot; it does not record a payment or interest charge in your
                            expense ledger.
                        </p>
                    </div>
                </DialogContent>
            </Dialog>
            <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Monthly repayment schedule</DialogTitle>
                        <DialogDescription>
                            Estimated payments from {monthLabel(1)}. Principal reduces the balance;
                            interest is the cost of borrowing.
                        </DialogDescription>
                    </DialogHeader>
                    <ol className='divide-y'>
                        {projection?.months
                            .slice(schedulePage * 12, (schedulePage + 1) * 12)
                            .map((month) => (
                                <li
                                    key={month.month}
                                    className='flex flex-col gap-3 py-4 first:pt-0'
                                >
                                    <h3 className='text-sm font-medium'>
                                        {monthLabel(month.month)}
                                    </h3>
                                    <dl className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,6rem),1fr))] gap-3 text-sm'>
                                        {(
                                            [
                                                ['Payment', month.paymentMinor],
                                                [
                                                    'Principal',
                                                    month.paymentMinor - month.interestMinor,
                                                ],
                                                ['Interest', month.interestMinor],
                                                ['Remaining', month.balanceMinor],
                                            ] as const
                                        ).map(([label, amount]) => (
                                            <div key={label} className='flex flex-col gap-1'>
                                                <dt className='text-muted-foreground'>{label}</dt>
                                                <dd className='font-medium tabular-nums'>
                                                    {money(amount)}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </li>
                            ))}
                    </ol>
                    <DialogFooter>
                        <Button
                            size='sm'
                            variant='outline'
                            disabled={schedulePage === 0}
                            onClick={() => setSchedulePage((current) => current - 1)}
                        >
                            Previous 12 months
                        </Button>
                        <Button
                            size='sm'
                            variant='outline'
                            disabled={(schedulePage + 1) * 12 >= (projection?.months.length ?? 0)}
                            onClick={() => setSchedulePage((current) => current + 1)}
                        >
                            Next 12 months
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
