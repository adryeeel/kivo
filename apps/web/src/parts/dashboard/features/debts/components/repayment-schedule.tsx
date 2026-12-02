import { useId, useRef, Fragment, useState } from 'react';

import { Badge } from '@kivo/ui/primitive/badge';
import { Label } from '@kivo/ui/primitive/label';
import { Button } from '@kivo/ui/primitive/button';
import { Checkbox } from '@kivo/ui/primitive/checkbox';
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
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuRadioItem,
    DropdownMenuRadioGroup,
} from '@kivo/ui/primitive/dropdown-menu';
import {
    CheckIcon,
    ClockIcon,
    ListFilterIcon,
    ChevronDownIcon,
    CircleAlertIcon,
    CalendarDaysIcon,
    TriangleAlertIcon,
} from '@kivo/ui/icons/symbols';

import type { Debt, DebtMonth } from '../helpers/debt';
import type { useDebtPlan } from '../hooks/use-debt-plan';
import { debtMonth, paidDebtIds, paymentStatus, scheduledDebtPayments } from '../helpers/debt';

const successTone = 'bg-primary/8 text-primary';
const statuses = {
    upcoming: { icon: null, label: 'Upcoming', tone: 'text-muted-foreground' },
    paid: { label: 'Paid', icon: CheckIcon, tone: `border-transparent ${successTone}` },
    overdue: {
        label: 'Overdue',
        icon: TriangleAlertIcon,
        tone: 'border-transparent bg-destructive/10 text-destructive',
    },
    due: {
        label: 'Due',
        icon: CircleAlertIcon,
        tone: 'border-transparent bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200',
    },
} as const;

const statusOptions = [
    { value: 'all', icon: ListFilterIcon, label: 'All statuses', tone: 'text-muted-foreground' },
    ...(['overdue', 'due', 'upcoming', 'paid'] as const).map((value) => {
        const { icon, tone, label } = statuses[value];
        return { tone, value, label, icon: icon ?? ClockIcon };
    }),
];
const pageSize = 6;

interface Props {
    asOf: string;
    debts: Debt[];
    planState: ReturnType<typeof useDebtPlan>;
    onEditPlan: React.MouseEventHandler<HTMLButtonElement>;
}

export function RepaymentSchedule({ asOf, debts, planState, onEditPlan }: Props) {
    const { plan, total, money, projection, monthLabel, planMessage, setPaymentPaid } = planState;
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
    const changeYear = (value: string) => {
        setYear(value);
        resetRows();
    };
    const changeStatus = (value: string) => {
        setStatusFilter(value);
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
        const scheduled = scheduledDebtPayments(payment);
        const paid = paidDebtIds(plan, month, scheduled);
        const paidCount = scheduled.filter(({ debtId }) => paid.includes(debtId)).length;

        return {
            paid,
            month,
            payment,
            scheduled,
            paidCount,
            status: paymentStatus(month, currentMonth, paidCount === scheduled.length),
        };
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
                                .map(({ paid, month, status, payment, scheduled, paidCount }) => {
                                    const label = monthLabel(payment.month);
                                    const open = expanded === payment.month;
                                    const {
                                        tone,
                                        icon: StatusIcon,
                                        label: statusLabel,
                                    } = statuses[status];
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
                                                    <span className='hidden sm:inline'>
                                                        {label}
                                                    </span>
                                                </TableHead>
                                                <TableCell className='px-2 py-2'>
                                                    <Badge
                                                        variant='outline'
                                                        className={`gap-1 px-1.5 ${tone}`}
                                                    >
                                                        {StatusIcon && (
                                                            <StatusIcon aria-hidden='true' />
                                                        )}
                                                        {statusLabel}
                                                    </Badge>
                                                    {paidCount > 0 &&
                                                        paidCount < scheduled.length && (
                                                            <span className='text-muted-foreground mt-1 block text-xs whitespace-normal'>
                                                                {paidCount} of {scheduled.length}{' '}
                                                                paid
                                                            </span>
                                                        )}
                                                </TableCell>
                                                <TableCell className='px-2 py-2 text-right font-medium wrap-anywhere whitespace-normal'>
                                                    {money(payment.paymentMinor)}
                                                </TableCell>
                                                <TableCell className='invisible overflow-hidden px-0 text-right @3xl:visible @3xl:px-3'>
                                                    {money(
                                                        payment.paymentMinor -
                                                            payment.interestMinor,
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
                                                        size='icon-sm'
                                                        variant='ghost'
                                                        className='aria-expanded:bg-muted pointer-coarse:size-10'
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
                                                            onChange={(debtId, checked) => {
                                                                const count =
                                                                    paidCount + (checked ? 1 : -1);
                                                                const nextStatus = paymentStatus(
                                                                    month,
                                                                    currentMonth,
                                                                    count === scheduled.length,
                                                                );
                                                                if (
                                                                    statusFilter !== 'all' &&
                                                                    nextStatus !== status
                                                                ) {
                                                                    heading.current?.focus();
                                                                    setExpanded(undefined);
                                                                    setPage(shownPage);
                                                                }
                                                                setPaymentPaid(
                                                                    month,
                                                                    debtId,
                                                                    checked,
                                                                    paid,
                                                                );
                                                                setNotice(
                                                                    `${debtNames.get(debtId)}, ${label}, marked ${checked ? 'paid' : 'unpaid'}.`,
                                                                );
                                                            }}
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
                        size='sm'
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

function PaymentDetails({
    id,
    paid,
    money,
    payment,
    onChange,
    paidCount,
    scheduled,
    debtNames,
}: {
    id: string;
    paid: string[];
    paidCount: number;
    payment: DebtMonth;
    scheduled: DebtMonth['payments'];
    money: (amount: number) => string;
    debtNames: Map<string, string>;
    onChange: (debtId: string, checked: boolean) => void;
}) {
    const unpaid = scheduled.reduce(
        (sum, item) => sum + (paid.includes(item.debtId) ? 0 : item.paymentMinor),
        0,
    );

    return (
        <div className='flex flex-col gap-3'>
            <dl className='grid grid-cols-2 gap-3 text-xs @3xl:hidden'>
                {[
                    { label: 'Principal', amount: payment.paymentMinor - payment.interestMinor },
                    { label: 'Interest', amount: payment.interestMinor },
                ].map(({ label, amount }) => (
                    <div key={label} className='flex min-w-0 flex-wrap items-baseline gap-x-1.5'>
                        <dt className='text-muted-foreground'>{label}</dt>
                        <dd className='font-medium wrap-anywhere'>{money(amount)}</dd>
                    </div>
                ))}
            </dl>
            <fieldset aria-labelledby={`${id}-heading`} className='min-w-0'>
                <div className='flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b pb-2'>
                    <div>
                        <p id={`${id}-heading`} className='font-medium'>
                            Payment by debt
                        </p>
                        <p className='text-muted-foreground text-xs'>
                            {paidCount} of {scheduled.length} paid
                        </p>
                    </div>
                    <p className='text-muted-foreground text-xs'>
                        Still to pay{' '}
                        <strong className='text-foreground font-medium'>{money(unpaid)}</strong>
                    </p>
                </div>
                <div className='divide-y'>
                    {scheduled.map(({ debtId, paymentMinor }) => {
                        const name = debtNames.get(debtId) ?? debtId;
                        const checkboxId = `${id}-${debtId}`;
                        return (
                            <Label
                                key={debtId}
                                htmlFor={checkboxId}
                                className='hover:bg-muted/50 min-h-11 cursor-pointer gap-2.5 py-2 leading-snug'
                            >
                                <Checkbox
                                    id={checkboxId}
                                    aria-label={`Mark ${name} paid`}
                                    checked={paid.includes(debtId)}
                                    onCheckedChange={(checked) => onChange(debtId, checked)}
                                />
                                <span className='min-w-0 flex-1 wrap-anywhere'>{name}</span>
                                <span className='shrink-0'>{money(paymentMinor)}</span>
                            </Label>
                        );
                    })}
                </div>
            </fieldset>
        </div>
    );
}
