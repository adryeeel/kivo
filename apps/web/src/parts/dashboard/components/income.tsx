import { useRef, useState } from 'react';

import { cn } from '@kivo/ui/lib/utils';
import { Button } from '@kivo/ui/primitive/button';
import { PencilIcon, BanknoteIcon } from '@kivo/ui/icons/symbols';
import { Empty, EmptyTitle, EmptyHeader, EmptyDescription } from '@kivo/ui/primitive/empty';
import {
    Card,
    CardTitle,
    CardHeader,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import type { DashboardData } from '../helpers/finance';
import { formatMoney, formatMonth } from '../helpers/finance';
import type { Income, TaxNotice, TaxPayment } from '../helpers/income';
import { taxStatus, outstandingTax, incomeAfterWithholding } from '../helpers/income';

import { IncomeEditor } from './income-editor';
import { AddTaxNotice, TaxPaymentDialog } from './tax-dialogs';
import { HouseholdContributions } from './household-contributions';

interface Props {
    data: DashboardData;
    family: DashboardData;
    month: string;
    onSave: (income: Income) => void;
    onNotice: (notice: TaxNotice) => void;
    onPayment: (noticeId: string, payment: TaxPayment) => void;
    onContribution: (amountMinor: number) => void;
}

export function IncomeOverview({
    data,
    month,
    onView,
    onFamily,
}: {
    data: DashboardData;
    month: string;
    onView: () => void;
    onFamily: () => void;
}) {
    const income = data.income.filter((item) => item.date.startsWith(`${month}-`));
    const received = income.reduce((sum, item) => sum + incomeAfterWithholding(item), 0);
    const due = data.taxNotices
        .filter((notice) => notice.dueDate.startsWith(`${month}-`))
        .reduce((sum, notice) => sum + outstandingTax(notice), 0);

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle>
                    <h2>Income & taxes</h2>
                </CardTitle>
                <CardDescription>Personal · Only you</CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-3'>
                <p className='font-heading text-2xl font-semibold tabular-nums'>
                    {formatMoney(received, data.workspace)}
                </p>
                <p className='text-muted-foreground text-sm'>
                    After recorded SS/IRS in {formatMonth(month, data.workspace.locale)}.
                </p>
                <p className='border-t pt-3 text-sm'>
                    {formatMoney(due, data.workspace)} still to pay on notices due this month.
                </p>
            </CardContent>
            <CardFooter className='flex flex-wrap gap-2'>
                <Button size='sm' variant='outline' onClick={onView}>
                    View income & taxes
                </Button>
                <Button size='sm' variant='ghost' onClick={onFamily}>
                    View family expenses
                </Button>
            </CardFooter>
        </Card>
    );
}

export function IncomeAndTaxes({
    data,
    month,
    family,
    onSave,
    onNotice,
    onPayment,
    onContribution,
}: Props) {
    const [editing, setEditing] = useState<Income>();
    const [editorOpen, setEditorOpen] = useState(false);
    const [noticeId, setNoticeId] = useState<string>();
    const [paymentOpen, setPaymentOpen] = useState(false);
    const paymentTrigger = useRef<HTMLButtonElement | null>(null);
    const income = data.income
        .filter((item) => item.date.startsWith(`${month}-`))
        .toSorted((a, b) => b.date.localeCompare(a.date));
    const notices = data.taxNotices.toSorted((a, b) => a.dueDate.localeCompare(b.dueDate));
    const selectedNotice = data.taxNotices.find((notice) => notice.id === noticeId);
    const gross = income.reduce((sum, item) => sum + item.grossMinor, 0);
    const after = income.reduce((sum, item) => sum + incomeAfterWithholding(item), 0);
    const due = notices.reduce((sum, notice) => sum + outstandingTax(notice), 0);
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const dateLabel = (date: string) =>
        new Intl.DateTimeFormat(data.workspace.locale, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
        }).format(new Date(`${date}T12:00:00Z`));

    return (
        <>
            <div className='flex min-w-0 flex-col gap-5'>
                <dl className='bg-card grid gap-x-6 gap-y-4 rounded-xl border p-5 sm:grid-cols-3'>
                    <div className='flex flex-col gap-2 border-b pb-4 sm:border-0 sm:pb-0'>
                        <dt className='text-muted-foreground text-sm'>After SS/IRS</dt>
                        <dd className='font-heading text-[clamp(1.5rem,8vw,2.25rem)] font-semibold tracking-tight tabular-nums sm:text-3xl'>
                            {money(after)}
                        </dd>
                        <dd className='text-muted-foreground text-sm'>
                            {money(gross - after)} withheld this month
                        </dd>
                    </div>
                    <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 sm:flex-col sm:items-start sm:justify-start sm:gap-2'>
                        <dt className='text-muted-foreground text-sm'>Gross income</dt>
                        <dd className='font-heading text-lg font-semibold tabular-nums sm:text-2xl'>
                            {money(gross)}
                        </dd>
                        <dd className='text-muted-foreground hidden text-sm sm:block'>
                            {formatMonth(month, data.workspace.locale)}
                        </dd>
                    </div>
                    <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 sm:flex-col sm:items-start sm:justify-start sm:gap-2'>
                        <dt className='text-muted-foreground text-sm'>Unpaid taxes · All dates</dt>
                        <dd className='font-heading text-lg font-semibold tabular-nums sm:text-2xl'>
                            {money(due)}
                        </dd>
                        <dd className='text-muted-foreground hidden text-sm sm:block'>
                            Notices only, excluding withholding
                        </dd>
                    </div>
                </dl>
                <div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]'>
                    <div className='flex min-w-0 flex-col gap-5'>
                        <Card size='sm' variant='outline'>
                            <CardHeader>
                                <CardTitle>
                                    <h2>Your income</h2>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {income.length === 0 ? (
                                    <Empty>
                                        <EmptyHeader>
                                            <EmptyTitle>No income recorded this month</EmptyTitle>
                                            <EmptyDescription>
                                                Add a salary payment or self-employed receipt with
                                                its actual deductions.
                                            </EmptyDescription>
                                        </EmptyHeader>
                                    </Empty>
                                ) : (
                                    <ul className='divide-y'>
                                        {income.map((item) => (
                                            <li
                                                key={item.id}
                                                className='flex flex-col gap-4 py-4 first:pt-0 last:pb-0'
                                            >
                                                <div className='flex min-w-0 flex-wrap items-start gap-2 sm:gap-3'>
                                                    <BanknoteIcon
                                                        className='text-muted-foreground mt-0.5 size-4 shrink-0'
                                                        aria-hidden='true'
                                                    />
                                                    <div className='flex min-w-[6rem] flex-1 flex-col gap-1'>
                                                        <h3 className='text-sm font-medium'>
                                                            {item.description}
                                                        </h3>
                                                        <p className='text-muted-foreground text-sm'>
                                                            {item.kind === 'salary'
                                                                ? 'Salary'
                                                                : 'Self-employed'}{' '}
                                                            · {dateLabel(item.date)}
                                                        </p>
                                                    </div>
                                                    <div className='flex shrink-0 flex-col items-end gap-1'>
                                                        <span className='font-medium tabular-nums'>
                                                            {money(incomeAfterWithholding(item))}
                                                        </span>
                                                        <span className='text-muted-foreground text-sm'>
                                                            After SS/IRS
                                                        </span>
                                                    </div>
                                                    <Button
                                                        size='icon-sm'
                                                        variant='ghost'
                                                        aria-label={`Update ${item.description}`}
                                                        onClick={() => {
                                                            setEditing(item);
                                                            setEditorOpen(true);
                                                        }}
                                                    >
                                                        <PencilIcon aria-hidden='true' />
                                                    </Button>
                                                </div>
                                                <details className='text-sm'>
                                                    <summary className='text-muted-foreground focus-visible:outline-ring w-fit cursor-pointer rounded-sm py-2 outline-offset-2 pointer-coarse:py-3'>
                                                        Gross & deductions
                                                    </summary>
                                                    <dl className='mt-2 flex flex-col gap-2 border-l pl-3'>
                                                        {(
                                                            [
                                                                ['Gross', item.grossMinor],
                                                                [
                                                                    'SS withheld',
                                                                    item.ssWithheldMinor,
                                                                ],
                                                                [
                                                                    'IRS withheld',
                                                                    item.irsWithheldMinor,
                                                                ],
                                                            ] as const
                                                        ).map(([label, amount]) => (
                                                            <div
                                                                key={label}
                                                                className='flex flex-wrap justify-between gap-2'
                                                            >
                                                                <dt className='text-muted-foreground'>
                                                                    {label}
                                                                </dt>
                                                                <dd className='tabular-nums'>
                                                                    {money(amount)}
                                                                </dd>
                                                            </div>
                                                        ))}
                                                    </dl>
                                                </details>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </CardContent>
                        </Card>
                        <Card size='sm' variant='outline'>
                            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-3'>
                                <div className='flex min-w-0 flex-col gap-1'>
                                    <CardTitle>
                                        <h2>Tax payments</h2>
                                    </CardTitle>
                                    <CardDescription>
                                        Amounts and dates from all recorded notices, separate from
                                        income withholding.
                                    </CardDescription>
                                </div>
                                <AddTaxNotice data={data} onSave={onNotice} />
                            </CardHeader>
                            <CardContent>
                                {notices.length === 0 ? (
                                    <Empty>
                                        <EmptyHeader>
                                            <EmptyTitle>No tax notices recorded</EmptyTitle>
                                            <EmptyDescription>
                                                Withholding stays on income records. Add an official
                                                notice when a separate payment is due.
                                            </EmptyDescription>
                                        </EmptyHeader>
                                    </Empty>
                                ) : (
                                    <ul className='divide-y'>
                                        {notices.map((notice) => {
                                            const remaining = outstandingTax(notice);
                                            const status = taxStatus(notice, data.asOf);
                                            const linked = data.income.find(
                                                (item) => item.id === notice.incomeId,
                                            );
                                            return (
                                                <li
                                                    key={notice.id}
                                                    className='flex flex-col gap-3 py-4 first:pt-0 last:pb-0'
                                                >
                                                    <div className='flex flex-wrap items-start justify-between gap-2'>
                                                        <div className='flex min-w-0 flex-col gap-1'>
                                                            <h3
                                                                id={`tax-notice-${notice.id}`}
                                                                tabIndex={-1}
                                                                className='focus-visible:outline-ring text-sm font-medium outline-offset-2 focus-visible:outline-2'
                                                            >
                                                                {notice.description}
                                                            </h3>
                                                            <p className='text-muted-foreground text-sm'>
                                                                {notice.kind === 'ss'
                                                                    ? 'SS · Segurança Social'
                                                                    : 'IRS · Income tax'}{' '}
                                                                · Due {dateLabel(notice.dueDate)}
                                                            </p>
                                                        </div>
                                                        <span
                                                            className={cn(
                                                                'text-sm font-medium',
                                                                status === 'Overdue'
                                                                    ? 'text-destructive'
                                                                    : status === 'Paid'
                                                                      ? 'text-primary'
                                                                      : 'text-muted-foreground',
                                                            )}
                                                        >
                                                            {status}
                                                        </span>
                                                    </div>
                                                    <dl className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-3 text-sm'>
                                                        <div className='flex flex-col gap-1'>
                                                            <dt className='text-muted-foreground'>
                                                                Outstanding
                                                            </dt>
                                                            <dd className='font-heading text-xl font-semibold tabular-nums'>
                                                                {money(remaining)}
                                                            </dd>
                                                        </div>
                                                        <div className='flex flex-col gap-1'>
                                                            <dt className='text-muted-foreground'>
                                                                Paid so far
                                                            </dt>
                                                            <dd className='font-medium tabular-nums'>
                                                                {money(
                                                                    notice.amountMinor - remaining,
                                                                )}
                                                            </dd>
                                                        </div>
                                                    </dl>
                                                    <details className='text-sm'>
                                                        <summary className='text-muted-foreground focus-visible:outline-ring w-fit cursor-pointer rounded-sm py-2 outline-offset-2 pointer-coarse:py-3'>
                                                            Notice & payment history
                                                        </summary>
                                                        <div className='mt-2 flex flex-col gap-3'>
                                                            <p className='text-muted-foreground text-sm'>
                                                                Related income:{' '}
                                                                {linked?.description ??
                                                                    'General or annual assessment'}
                                                                .
                                                            </p>
                                                            {notice.payments.length > 0 && (
                                                                <ul
                                                                    className='text-muted-foreground flex flex-col gap-1 text-sm'
                                                                    aria-label={`Payments for ${notice.description}`}
                                                                >
                                                                    {notice.payments.map(
                                                                        (payment) => (
                                                                            <li
                                                                                key={payment.id}
                                                                                className='flex flex-wrap justify-between gap-2'
                                                                            >
                                                                                <span>
                                                                                    {dateLabel(
                                                                                        payment.date,
                                                                                    )}
                                                                                </span>
                                                                                <span className='tabular-nums'>
                                                                                    {money(
                                                                                        payment.amountMinor,
                                                                                    )}
                                                                                </span>
                                                                            </li>
                                                                        ),
                                                                    )}
                                                                </ul>
                                                            )}
                                                        </div>
                                                    </details>
                                                    {remaining > 0 && (
                                                        <Button
                                                            size='sm'
                                                            variant='outline'
                                                            className='w-fit max-w-full whitespace-normal'
                                                            aria-label={`Record payment for ${notice.description}`}
                                                            onClick={(event) => {
                                                                paymentTrigger.current =
                                                                    event.currentTarget;
                                                                setNoticeId(notice.id);
                                                                setPaymentOpen(true);
                                                            }}
                                                        >
                                                            Record payment
                                                        </Button>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                    <div className='flex min-w-0 flex-col gap-5'>
                        <HouseholdContributions
                            data={family}
                            month={month}
                            onChange={onContribution}
                        />
                        <details className='text-muted-foreground rounded-xl border px-4 py-2 text-sm leading-6'>
                            <summary className='text-foreground focus-visible:outline-ring cursor-pointer py-2 font-medium outline-offset-2 pointer-coarse:py-3'>
                                About these totals
                            </summary>
                            <div className='mt-3 flex flex-col gap-3'>
                                <p>
                                    Salary SS and IRS deducted on a payslip are already withheld.
                                    Self-employed SS contributions and IRS assessments can require
                                    separate payments.
                                </p>
                                <p>
                                    IRS withholding is not your final annual tax liability. Amounts
                                    here come from your payslip, receipt, or notice; no universal
                                    tax rate is applied.
                                </p>
                                <p>
                                    After SS/IRS is not a bank balance and excludes other payroll
                                    adjustments. These records do not add expenses or change family
                                    balances.
                                </p>
                            </div>
                        </details>
                    </div>
                </div>
            </div>
            {editing && (
                <IncomeEditor
                    key={editing.id}
                    income={editing}
                    open={editorOpen}
                    month={month}
                    months={data.months.map((item) => item.value)}
                    asOf={data.asOf}
                    onOpenChange={setEditorOpen}
                    onSave={onSave}
                />
            )}
            {selectedNotice && (
                <TaxPaymentDialog
                    key={selectedNotice.id}
                    notice={selectedNotice}
                    data={data}
                    open={paymentOpen}
                    onOpenChange={setPaymentOpen}
                    onSave={onPayment}
                    finalFocus={() =>
                        paymentTrigger.current?.isConnected
                            ? paymentTrigger.current
                            : document.getElementById(`tax-notice-${selectedNotice.id}`)
                    }
                />
            )}
        </>
    );
}
