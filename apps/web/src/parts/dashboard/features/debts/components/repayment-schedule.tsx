import { useId, useRef, Fragment, useState } from 'react';

import { Badge } from '@kivo/ui/primitive/badge';
import { Button } from '@kivo/ui/primitive/button';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { CheckIcon, ChevronDownIcon } from '@kivo/ui/icons/symbols';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Table,
    TableRow,
    TableBody,
    TableHead,
    TableCell,
    TableHeader,
} from '@kivo/ui/primitive/table';

import type { Debt, DebtMonth } from '../helpers/debt';
import type { useDebtPlan } from '../hooks/use-debt-plan';
import { debtMonth, paymentStatus } from '../helpers/debt';

const statuses = {
    due: { label: 'Due', variant: 'default' },
    paid: { label: 'Paid', variant: 'secondary' },
    upcoming: { label: 'Upcoming', variant: 'outline' },
    overdue: { label: 'Overdue', variant: 'destructive' },
} as const;

const statusOptions = [
    { value: 'all', label: 'All statuses' },
    ...Object.entries(statuses).map(([value, { label }]) => ({ value, label })),
];
const pageSize = 6;
const successTone = 'bg-primary/8 text-primary';

interface Props {
    asOf: string;
    debts: Debt[];
    planState: ReturnType<typeof useDebtPlan>;
    onEditPlan: React.MouseEventHandler<HTMLButtonElement>;
}

export function RepaymentSchedule({ asOf, debts, planState, onEditPlan }: Props) {
    const { total, money, projection, monthLabel, paidMonths, togglePaid, planMessage } = planState;
    const [selectedYear, setYear] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(0);
    const [expanded, setExpanded] = useState<number>();
    const [notice, setNotice] = useState('');
    const [currentMonth] = useState(() => new Date().toISOString().slice(0, 7));
    const heading = useRef<HTMLHeadingElement>(null);
    const id = useId();

    const resetRows = () => {
        setPage(0);
        setExpanded(undefined);
    };
    const changeYear = (value: string | null) => {
        if (value) setYear(value);
        resetRows();
    };
    const changeStatus = (value: string | null) => {
        if (value) setStatusFilter(value);
        resetRows();
    };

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

    const payments = projection.months.map((payment) => {
        const month = debtMonth(asOf, payment.month);
        return { month, payment, status: paymentStatus(month, currentMonth, paidMonths) };
    });
    const monthlyPayment = payments.find(({ month }) => month === currentMonth);
    const settled =
        monthlyPayment?.status === 'paid' && !payments.some(({ status }) => status === 'overdue');
    const years = [...new Set(payments.map(({ month }) => month.slice(0, 4)))];
    const year = years.includes(selectedYear) ? selectedYear : 'all';
    const filtered = payments.filter(
        ({ month, status }) =>
            (year === 'all' || month.startsWith(year)) &&
            (statusFilter === 'all' || statusFilter === status),
    );
    const lastPage = Math.max(0, Math.ceil(filtered.length / pageSize) - 1);
    const shownPage = Math.min(page, lastPage);
    const start = shownPage * pageSize;
    const debtNames = new Map(debts.map(({ id, name }) => [id, name]));

    return (
        <section aria-labelledby={id} className='@container flex min-w-0 flex-col gap-3'>
            {settled && (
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
                            {monthLabel(monthlyPayment.payment.month)} are marked paid.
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
                    <div className='flex flex-wrap gap-3'>
                        <div className='flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium sm:flex-none'>
                            <label htmlFor={`${id}-status`}>Status</label>
                            <SelectMenu
                                value={statusFilter}
                                items={statusOptions}
                                onValueChange={changeStatus}
                                trigger={{
                                    size: 'sm',
                                    id: `${id}-status`,
                                    'aria-label': 'Filter by status',
                                }}
                            />
                        </div>
                        <div className='flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium sm:flex-none'>
                            <label htmlFor={`${id}-year`}>Year</label>
                            <SelectMenu
                                value={year}
                                items={[
                                    { value: 'all', label: 'All years' },
                                    ...years.map((value) => ({ value, label: value })),
                                ]}
                                onValueChange={changeYear}
                                trigger={{
                                    size: 'sm',
                                    id: `${id}-year`,
                                    'aria-label': 'Filter by year',
                                }}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className='px-0'>
                    <Table aria-label='Monthly payment accrual' className='border-y tabular-nums'>
                        <TableHeader>
                            <TableRow className='bg-muted/45'>
                                <TableHead scope='col' className='px-2 sm:pl-4'>
                                    Month
                                </TableHead>
                                <TableHead scope='col' className='px-2'>
                                    Status
                                </TableHead>
                                <TableHead scope='col' className='px-2 text-right'>
                                    Payment
                                </TableHead>
                                <TableHead
                                    scope='col'
                                    className='hidden text-right @3xl:table-cell'
                                >
                                    Principal
                                </TableHead>
                                <TableHead
                                    scope='col'
                                    className='hidden text-right @3xl:table-cell'
                                >
                                    Interest
                                </TableHead>
                                <TableHead
                                    scope='col'
                                    className='hidden text-right @3xl:table-cell'
                                >
                                    Balance
                                </TableHead>
                                <TableHead scope='col' className='w-10 px-2'>
                                    <span className='sr-only'>Details</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.length === 0 && (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className='text-muted-foreground p-4 whitespace-normal'
                                    >
                                        No payments match these filters.
                                    </TableCell>
                                </TableRow>
                            )}
                            {filtered
                                .slice(start, start + pageSize)
                                .map(({ month, status, payment }) => {
                                    const label = monthLabel(payment.month);
                                    const open = expanded === payment.month;
                                    const paid = status === 'paid';
                                    const detailsId = `${id}-${payment.month}`;
                                    return (
                                        <Fragment key={month}>
                                            <TableRow>
                                                <TableHead
                                                    scope='row'
                                                    className='h-auto px-2 py-2 whitespace-normal sm:pl-4'
                                                >
                                                    <span className='sm:hidden'>
                                                        {monthLabel(payment.month, 'short')}
                                                    </span>
                                                    <span className='hidden sm:inline'>
                                                        {label}
                                                    </span>
                                                </TableHead>
                                                <TableCell className='px-2'>
                                                    <Badge
                                                        variant={statuses[status].variant}
                                                        className={paid ? successTone : undefined}
                                                    >
                                                        {statuses[status].label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className='px-2 text-right font-medium'>
                                                    {money(payment.paymentMinor)}
                                                </TableCell>
                                                <TableCell className='hidden text-right @3xl:table-cell'>
                                                    {money(
                                                        payment.paymentMinor -
                                                            payment.interestMinor,
                                                    )}
                                                </TableCell>
                                                <TableCell className='hidden text-right @3xl:table-cell'>
                                                    {money(payment.interestMinor)}
                                                </TableCell>
                                                <TableCell className='hidden text-right @3xl:table-cell'>
                                                    {money(payment.balanceMinor)}
                                                </TableCell>
                                                <TableCell className='px-2 text-right'>
                                                    <Button
                                                        size='icon-sm'
                                                        variant='ghost'
                                                        className='pointer-coarse:size-10'
                                                        aria-label={`Payment breakdown for ${label}`}
                                                        aria-expanded={open}
                                                        aria-controls={open ? detailsId : undefined}
                                                        onClick={() =>
                                                            setExpanded(
                                                                open ? undefined : payment.month,
                                                            )
                                                        }
                                                    >
                                                        <ChevronDownIcon
                                                            className={
                                                                open ? 'rotate-180' : undefined
                                                            }
                                                            aria-hidden='true'
                                                        />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                            {open && (
                                                <TableRow className='bg-muted/40'>
                                                    <TableCell
                                                        id={detailsId}
                                                        colSpan={7}
                                                        className='px-3 py-4 whitespace-normal sm:px-4'
                                                    >
                                                        <PaymentDetails
                                                            payment={payment}
                                                            money={money}
                                                            debtNames={debtNames}
                                                        />
                                                        <Button
                                                            size='sm'
                                                            variant='outline'
                                                            className='mt-3 pointer-coarse:min-h-11'
                                                            aria-label={`Mark ${paid ? 'unpaid' : 'paid'} for ${label}`}
                                                            onClick={() => {
                                                                if (statusFilter !== 'all') {
                                                                    heading.current?.focus();
                                                                    setExpanded(undefined);
                                                                    setPage(shownPage);
                                                                }
                                                                togglePaid(month);
                                                                setNotice(
                                                                    `${label} marked ${paid ? 'unpaid' : 'paid'}.`,
                                                                );
                                                            }}
                                                        >
                                                            {paid ? 'Mark unpaid' : 'Mark paid'}
                                                        </Button>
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
                            {filtered.length
                                ? `${start + 1}–${Math.min(start + pageSize, filtered.length)} of ${filtered.length} payments`
                                : '0 payments'}
                        </p>
                        {lastPage > 0 && (
                            <div className='flex flex-wrap gap-2'>
                                <Button
                                    size='sm'
                                    variant='outline'
                                    disabled={shownPage === 0}
                                    onClick={() => {
                                        setPage(shownPage - 1);
                                        setExpanded(undefined);
                                    }}
                                >
                                    Previous
                                </Button>
                                <Button
                                    size='sm'
                                    variant='outline'
                                    disabled={shownPage === lastPage}
                                    onClick={() => {
                                        setPage(shownPage + 1);
                                        setExpanded(undefined);
                                    }}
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

function PaymentDetails({
    money,
    payment,
    debtNames,
}: {
    payment: DebtMonth;
    money: (amount: number) => string;
    debtNames: Map<string, string>;
}) {
    return (
        <div className='flex flex-col gap-3'>
            <dl className='grid grid-cols-2 gap-3 sm:grid-cols-3 @3xl:hidden'>
                {[
                    { label: 'Principal', amount: payment.paymentMinor - payment.interestMinor },
                    { label: 'Interest', amount: payment.interestMinor },
                    { label: 'Remaining balance', amount: payment.balanceMinor },
                ].map(({ label, amount }) => (
                    <div key={label} className='min-w-0'>
                        <dt className='text-muted-foreground'>{label}</dt>
                        <dd className='font-medium wrap-anywhere'>{money(amount)}</dd>
                    </div>
                ))}
            </dl>
            <div className='flex min-w-0 flex-col gap-1'>
                <p className='font-medium'>Payment by debt</p>
                <dl className='flex max-w-md flex-col gap-1'>
                    {payment.payments.map((item) => (
                        <div key={item.debtId} className='flex flex-wrap justify-between gap-x-3'>
                            <dt className='text-muted-foreground min-w-0 wrap-anywhere'>
                                {debtNames.get(item.debtId)}
                            </dt>
                            <dd>{money(item.paymentMinor)}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </div>
    );
}
