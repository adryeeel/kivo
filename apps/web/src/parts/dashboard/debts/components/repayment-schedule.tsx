import { Fragment } from 'react';
import type { Debt } from '@dashboard/debts/model';
import type { useDebtPlan } from '@dashboard/debts/hooks/use-debt-plan';

import { Button } from '@kivo/ui/primitive/button';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Table,
    TableRow,
    TableBody,
    TableHead,
    TableCell,
    TableHeader,
} from '@kivo/ui/primitive/table';
import {
    CheckIcon,
    ClockIcon,
    ListFilterIcon,
    ChevronDownIcon,
    CalendarDaysIcon,
} from '@kivo/ui/icons/symbols';
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuRadioItem,
    DropdownMenuRadioGroup,
} from '@kivo/ui/primitive/dropdown-menu';

import { useRepaymentSchedule } from '../hooks/use-repayment-schedule';

import { PaymentDetails } from './payment-details';
import { DebtPaymentBadge, debtPaymentStatuses } from './debt-payment-badge';

const successTone = 'bg-primary/8 text-primary';
const statusOptions = [
    { value: 'all', icon: ListFilterIcon, label: 'All statuses', tone: 'text-muted-foreground' },
    ...(['overdue', 'due', 'upcoming', 'paid'] as const).map((value) => {
        const { icon, tone, label } = debtPaymentStatuses[value];
        return { tone, value, label, icon: icon ?? ClockIcon };
    }),
];

interface Props {
    asOf: string;
    debts: Debt[];
    reviewMonth?: string;
    planState: ReturnType<typeof useDebtPlan>;
    onEditPlan: React.MouseEventHandler<HTMLButtonElement>;
}

export function RepaymentSchedule({ asOf, debts, planState, onEditPlan, reviewMonth }: Props) {
    const { total, money, projection, monthLabel, planMessage } = planState;
    const {
        id,
        notice,
        heading,
        expanded,
        nextPage,
        debtNames,
        changeYear,
        paymentPage,
        statusFilter,
        changeStatus,
        previousPage,
        reviewTrigger,
        togglePayment,
        changePayment,
        settledPayment,
    } = useRepaymentSchedule({ asOf, debts, planState, reviewMonth });
    const { end, rows, year, count, years, start, lastPage, shownPage } = paymentPage;

    if (projection?.status !== 'paid-off' || total === 0) {
        return (
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2'>Payment accrual</CardTitle>
                </CardHeader>
                <CardContent className='flex flex-col items-start gap-3'>
                    <p className='text-muted-foreground text-sm'>
                        {total > 0
                            ? planMessage || 'Set a monthly budget to see planned payments here.'
                            : 'Add a debt with an outstanding balance to start a schedule.'}
                    </p>
                    {total > 0 && (
                        <Button variant='outline' aria-haspopup='dialog' onClick={onEditPlan}>
                            Review payoff plan
                        </Button>
                    )}
                </CardContent>
            </Card>
        );
    }

    return (
        <section aria-labelledby={id} className='@container flex min-w-0 flex-col gap-3'>
            {settledPayment && (
                <div
                    className={`border-primary/20 flex items-start gap-3 rounded-xl border p-4 ${successTone}`}
                >
                    <span className='bg-primary/12 flex size-9 shrink-0 items-center justify-center rounded-full'>
                        <CheckIcon className='size-5' aria-hidden='true' />
                    </span>
                    <div className='flex min-w-0 flex-col gap-1'>
                        <p className='font-heading text-base font-semibold'>
                            All settled for the month
                        </p>
                        <p className='text-foreground/80 text-sm'>
                            All scheduled payments through{' '}
                            {monthLabel(settledPayment.payment.month)} are marked paid.
                        </p>
                    </div>
                </div>
            )}
            <Card size='sm' variant='outline'>
                <CardHeader className='gap-3'>
                    <div className='flex flex-col gap-1'>
                        <h2
                            ref={heading}
                            id={id}
                            tabIndex={-1}
                            className='font-heading text-base font-semibold'
                        >
                            Payment accrual
                        </h2>
                        <CardDescription>
                            Monthly projections. Payment status resets on reload.
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent className='px-0'>
                    <Table
                        aria-label='Monthly payment accrual'
                        className='table-fixed border-y tabular-nums @3xl:table-auto'
                    >
                        <colgroup>
                            <col className='w-[31%] @3xl:w-auto' />
                            <col className='w-[31%] @3xl:w-auto' />
                            <col />
                            <col span={3} className='collapse w-0 @3xl:visible @3xl:w-auto' />
                            <col className='w-12' />
                        </colgroup>
                        <TableHeader>
                            <TableRow className='bg-muted'>
                                <TableHead
                                    scope='col'
                                    aria-label='Month'
                                    className='h-10 px-2 sm:pl-4'
                                >
                                    <ColumnFilter
                                        label='Month'
                                        accessibleLabel='Filter by year'
                                        value={year}
                                        options={[
                                            {
                                                value: 'all',
                                                label: 'All years',
                                                icon: CalendarDaysIcon,
                                            },
                                            ...years.map((value) => ({
                                                value,
                                                label: value,
                                                icon: CalendarDaysIcon,
                                            })),
                                        ]}
                                        onChange={changeYear}
                                    />
                                </TableHead>
                                <TableHead scope='col' aria-label='Status' className='h-10 px-2'>
                                    <ColumnFilter
                                        label='Status'
                                        accessibleLabel='Filter by status'
                                        value={statusFilter}
                                        options={statusOptions}
                                        onChange={changeStatus}
                                    />
                                </TableHead>
                                <TableHead scope='col' className='h-10 px-2 text-right'>
                                    Payment
                                </TableHead>
                                <TableHead
                                    scope='col'
                                    className='invisible overflow-hidden px-0 text-right @3xl:visible @3xl:px-3'
                                >
                                    Principal
                                </TableHead>
                                <TableHead
                                    scope='col'
                                    className='invisible overflow-hidden px-0 text-right @3xl:visible @3xl:px-3'
                                >
                                    Interest
                                </TableHead>
                                <TableHead
                                    scope='col'
                                    className='invisible overflow-hidden px-0 text-right @3xl:visible @3xl:px-3'
                                >
                                    Balance
                                </TableHead>
                                <TableHead scope='col' className='w-12 px-1'>
                                    <span className='sr-only'>Details</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {count === 0 && (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className='text-muted-foreground p-4 whitespace-normal'
                                    >
                                        No payments match these filters.
                                    </TableCell>
                                </TableRow>
                            )}
                            {rows.map((row) => {
                                const { paid, month, status, payment, scheduled, paidCount } = row;
                                const label = monthLabel(payment.month);
                                const open = expanded === payment.month;
                                const detailsId = `${id}-${payment.month}`;
                                return (
                                    <Fragment key={month}>
                                        <TableRow className='bg-card has-aria-expanded:bg-card'>
                                            <TableHead
                                                scope='row'
                                                className='h-auto px-2 py-2 whitespace-normal sm:pl-4'
                                            >
                                                <span className='sm:hidden'>
                                                    {monthLabel(payment.month, 'short')}
                                                </span>
                                                <span className='hidden sm:inline'>{label}</span>
                                            </TableHead>
                                            <TableCell className='px-2 py-2'>
                                                <DebtPaymentBadge status={status} />
                                                {paidCount > 0 && paidCount < scheduled.length && (
                                                    <span className='text-muted-foreground mt-1 block text-xs whitespace-normal'>
                                                        {paidCount} of {scheduled.length} paid
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className='px-2 py-2 text-right font-medium wrap-anywhere whitespace-normal'>
                                                {money(payment.paymentMinor)}
                                            </TableCell>
                                            <TableCell className='invisible overflow-hidden px-0 text-right @3xl:visible @3xl:px-3'>
                                                {money(
                                                    payment.paymentMinor - payment.interestMinor,
                                                )}
                                            </TableCell>
                                            <TableCell className='invisible overflow-hidden px-0 text-right @3xl:visible @3xl:px-3'>
                                                {money(payment.interestMinor)}
                                            </TableCell>
                                            <TableCell className='invisible overflow-hidden px-0 text-right @3xl:visible @3xl:px-3'>
                                                {money(payment.balanceMinor)}
                                            </TableCell>
                                            <TableCell className='px-1 py-1 text-right'>
                                                <Button
                                                    ref={
                                                        month === reviewMonth
                                                            ? reviewTrigger
                                                            : undefined
                                                    }
                                                    size='icon-sm'
                                                    variant='ghost'
                                                    className='aria-expanded:bg-muted scroll-mt-24 pointer-coarse:size-10'
                                                    aria-label={`Payment breakdown for ${label}`}
                                                    aria-expanded={open}
                                                    aria-controls={open ? detailsId : undefined}
                                                    onClick={() => togglePayment(payment.month)}
                                                >
                                                    <ChevronDownIcon
                                                        className={open ? 'rotate-180' : undefined}
                                                        aria-hidden='true'
                                                    />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                        {open && (
                                            <TableRow className='bg-background'>
                                                <TableCell
                                                    id={detailsId}
                                                    colSpan={7}
                                                    className='border-l-primary/25 border-l-2 px-3 py-3 whitespace-normal sm:px-4 [&:has([role=checkbox])]:pr-3 sm:[&:has([role=checkbox])]:pr-4'
                                                >
                                                    <PaymentDetails
                                                        id={detailsId}
                                                        paid={paid}
                                                        paidCount={paidCount}
                                                        money={money}
                                                        payment={payment}
                                                        scheduled={scheduled}
                                                        debtNames={debtNames}
                                                        onChange={(debtId, checked) =>
                                                            changePayment(row, debtId, checked)
                                                        }
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </Fragment>
                                );
                            })}
                        </TableBody>
                    </Table>
                    <div className='flex flex-wrap items-center justify-between gap-2 px-4 pt-3'>
                        <p className='text-muted-foreground text-sm' aria-live='polite'>
                            {count ? `${start + 1}–${end} of ${count} payments` : '0 payments'}
                        </p>
                        {lastPage > 0 && (
                            <div className='flex flex-wrap gap-2'>
                                <Button
                                    variant='outline'
                                    disabled={shownPage === 0}
                                    onClick={previousPage}
                                >
                                    Previous
                                </Button>
                                <Button
                                    variant='outline'
                                    disabled={shownPage === lastPage}
                                    onClick={nextPage}
                                >
                                    Next
                                </Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
            <output className='sr-only' aria-live='polite'>
                {notice}
            </output>
        </section>
    );
}

interface FilterOption {
    value: string;
    label: string;
    icon: typeof ListFilterIcon;
    tone?: string;
}

function ColumnFilter({
    label,
    value,
    options,
    onChange,
    accessibleLabel,
}: {
    label: string;
    accessibleLabel: string;
    value: string;
    options: FilterOption[];
    onChange: (value: string) => void;
}) {
    const selected = options.find((option) => option.value === value)?.label;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant='ghost'
                        className='data-[filtered]:bg-primary/10 data-[filtered]:text-primary -ml-1.5 gap-1 px-1.5 pointer-coarse:min-h-10'
                    />
                }
                aria-label={accessibleLabel}
                aria-description={selected}
                title={selected}
                data-filtered={value !== 'all' ? '' : undefined}
            >
                {label}
                <ListFilterIcon className='size-3.5' aria-hidden='true' />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuRadioGroup
                    value={value}
                    onValueChange={onChange}
                    aria-label={accessibleLabel}
                >
                    {options.map(({ tone, value, label, icon: Icon }) => (
                        <DropdownMenuRadioItem key={value} value={value} closeOnClick>
                            <span
                                className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full ${tone ?? 'text-muted-foreground'}`}
                            >
                                <Icon aria-hidden='true' />
                            </span>
                            {label}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
