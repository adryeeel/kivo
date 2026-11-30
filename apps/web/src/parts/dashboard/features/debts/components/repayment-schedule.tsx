import type { RefObject } from 'react';
import { useId, useRef, useState } from 'react';

import { Badge } from '@kivo/ui/primitive/badge';
import { Button } from '@kivo/ui/primitive/button';
import { XIcon, ChevronDownIcon } from '@kivo/ui/icons/symbols';
import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';
import {
    Select,
    SelectItem,
    SelectGroup,
    SelectValue,
    SelectContent,
    SelectTrigger,
} from '@kivo/ui/primitive/select';
import {
    Dialog,
    DialogClose,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { Debt } from '../helpers/debt';
import type { useDebtPlan } from '../hooks/use-debt-plan';

interface Props {
    open: boolean;
    debts: Debt[];
    onOpenChange: (open: boolean) => void;
    returnFocus: RefObject<HTMLButtonElement | null>;
    planState: ReturnType<typeof useDebtPlan>;
}

const monthsPerPage = 12;

export function RepaymentSchedule({ open, debts, planState, returnFocus, onOpenChange }: Props) {
    const { total, money, payoff, projection, monthLabel, schedulePage, setSchedulePage } =
        planState;
    const [expandedMonth, setExpandedMonth] = useState<number | null>(null);
    const closeButton = useRef<HTMLButtonElement>(null);
    const scrollArea = useRef<HTMLDivElement>(null);
    const focusLastMonth = useRef(false);
    const detailId = useId();
    if (projection?.status !== 'paid-off') return null;

    const { months, totalPaidMinor } = projection;
    const pageCount = Math.ceil(months.length / monthsPerPage);
    const page = Math.min(schedulePage, pageCount - 1);
    const visibleMonths = months.slice(page * monthsPerPage, (page + 1) * monthsPerPage);
    const lastVisibleMonth = visibleMonths.at(-1)!;
    const repaidPercent = Math.floor(((total - lastVisibleMonth.balanceMinor) / total) * 100);
    const debtNames = new Map(debts.map(({ id, name }) => [id, name]));
    const ranges = Array.from({ length: pageCount }, (_, index) => {
        const first = index * monthsPerPage + 1;
        const last = Math.min(first + monthsPerPage - 1, months.length);
        return {
            value: String(index),
            label:
                first === last ? monthLabel(first) : `${monthLabel(first)} – ${monthLabel(last)}`,
        };
    });
    const changePage = (value: string | null) => {
        if (value === null) return;
        setExpandedMonth(null);
        setSchedulePage(Number(value));
        scrollArea.current?.scrollTo({ top: 0 });
    };
    const jumpToPayoff = () => {
        focusLastMonth.current = true;
        changePage(String(pageCount - 1));
    };
    const handleOpenChange = (next: boolean) => {
        if (!next) setExpandedMonth(null);
        onOpenChange(next);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                initialFocus={closeButton}
                finalFocus={returnFocus}
                showCloseButton={false}
                className='max-h-[calc(100dvh-1rem)] max-w-[calc(100%-1rem)] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden p-0 sm:max-h-[calc(100dvh-3rem)] sm:max-w-2xl'
            >
                <DialogHeader className='relative gap-1 border-b px-4 py-3 sm:px-5'>
                    <DialogTitle className='pr-12 font-semibold'>
                        Monthly repayment schedule
                    </DialogTitle>
                    <DialogDescription>Projected payments for your current plan.</DialogDescription>
                    <DialogClose
                        ref={closeButton}
                        render={
                            <Button
                                variant='ghost'
                                size='icon-sm'
                                aria-label='Close schedule'
                                className='absolute top-3 right-3 pointer-coarse:size-11'
                            />
                        }
                    >
                        <XIcon aria-hidden='true' />
                    </DialogClose>
                </DialogHeader>
                <div
                    ref={scrollArea}
                    className='min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5'
                >
                    <div className='bg-primary/5 border-primary/20 rounded-lg border p-3 sm:p-4'>
                        <p className='text-muted-foreground text-xs font-medium'>
                            Estimated debt-free
                        </p>
                        <p className='font-heading mt-1 text-2xl leading-tight font-semibold tracking-tight'>
                            {payoff}
                        </p>
                        <p className='text-muted-foreground mt-2 flex flex-wrap gap-x-2 gap-y-1 text-sm'>
                            <span>
                                {months.length} {months.length === 1 ? 'payment' : 'payments'}
                            </span>
                            <span>·</span>
                            <span>
                                <span className='text-foreground font-medium whitespace-nowrap tabular-nums'>
                                    {money(totalPaidMinor)}
                                </span>{' '}
                                total paid
                            </span>
                        </p>
                    </div>
                    <div className='mt-5 flex flex-col gap-3'>
                        {pageCount > 1 && (
                            <Select value={String(page)} onValueChange={changePage} items={ranges}>
                                <SelectTrigger
                                    aria-label='Schedule period'
                                    className='w-full *:data-[slot=select-value]:whitespace-normal'
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {ranges.map(({ value, label }) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        )}
                        <Progress value={repaidPercent} max={100} className='gap-1.5'>
                            <ProgressLabel>
                                Debt repaid by {monthLabel(lastVisibleMonth.month, 'short')}{' '}
                                (projected)
                            </ProgressLabel>
                            <ProgressValue>{() => `${repaidPercent}%`}</ProgressValue>
                        </Progress>
                    </div>
                    <h3 className='mt-6 mb-1 font-medium'>Monthly payments</h3>
                    <ol className='divide-y border-y'>
                        {visibleMonths.map((month) => {
                            const label = monthLabel(month.month);
                            const expanded = expandedMonth === month.month;
                            const final = month.balanceMinor === 0;
                            return (
                                <li
                                    key={month.month}
                                    className={final ? 'bg-primary/5' : undefined}
                                >
                                    <button
                                        type='button'
                                        aria-label={`Payment breakdown for ${label}`}
                                        aria-describedby={
                                            final
                                                ? `${detailId}-summary-${month.month} ${detailId}-final`
                                                : `${detailId}-summary-${month.month}`
                                        }
                                        aria-expanded={expanded}
                                        aria-controls={expanded ? detailId : undefined}
                                        ref={
                                            final
                                                ? (button) => {
                                                      if (button && focusLastMonth.current) {
                                                          focusLastMonth.current = false;
                                                          button.focus();
                                                      }
                                                  }
                                                : undefined
                                        }
                                        className='group focus-visible:outline-ring hover:bg-muted/45 grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-sm px-2 py-3 text-left outline-offset-[-2px]'
                                        onClick={() =>
                                            setExpandedMonth(expanded ? null : month.month)
                                        }
                                    >
                                        <span className='flex min-w-0 flex-col gap-1.5 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:items-center sm:gap-4'>
                                            <span className='flex flex-wrap items-center gap-x-2 gap-y-1 font-medium'>
                                                {label}
                                                {final && (
                                                    <Badge
                                                        id={`${detailId}-final`}
                                                        variant='secondary'
                                                        className='bg-primary/10 text-primary'
                                                    >
                                                        Final payment
                                                    </Badge>
                                                )}
                                            </span>
                                            <span
                                                id={`${detailId}-summary-${month.month}`}
                                                className='flex flex-wrap gap-x-4 gap-y-1 sm:justify-between'
                                            >
                                                <span className='flex flex-wrap items-baseline gap-x-1.5 text-sm'>
                                                    <span className='text-muted-foreground'>
                                                        Payment
                                                    </span>
                                                    <span className='font-semibold whitespace-nowrap tabular-nums'>
                                                        {money(month.paymentMinor)}
                                                    </span>
                                                </span>
                                                <span className='flex flex-wrap items-baseline gap-x-1.5 text-sm'>
                                                    <span className='text-muted-foreground'>
                                                        Remaining
                                                    </span>
                                                    <span className='font-semibold whitespace-nowrap tabular-nums'>
                                                        {money(month.balanceMinor)}
                                                    </span>
                                                </span>
                                            </span>
                                        </span>
                                        <ChevronDownIcon
                                            aria-hidden='true'
                                            className='text-muted-foreground size-4 group-aria-expanded:rotate-180'
                                        />
                                    </button>
                                    {expanded && (
                                        <div
                                            id={detailId}
                                            className='bg-muted/45 mx-2 mb-3 rounded-md p-3'
                                        >
                                            <dl className='flex flex-wrap gap-x-6 gap-y-2 border-b pb-3'>
                                                <div>
                                                    <dt className='text-muted-foreground'>
                                                        Principal
                                                    </dt>
                                                    <dd className='font-medium whitespace-nowrap tabular-nums'>
                                                        {money(
                                                            month.paymentMinor -
                                                                month.interestMinor,
                                                        )}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className='text-muted-foreground'>
                                                        Interest
                                                    </dt>
                                                    <dd className='font-medium whitespace-nowrap tabular-nums'>
                                                        {money(month.interestMinor)}
                                                    </dd>
                                                </div>
                                            </dl>
                                            <h4 className='mt-3 mb-2 font-medium'>
                                                Payment by debt
                                            </h4>
                                            <dl className='grid gap-2'>
                                                {month.payments
                                                    .filter(({ paymentMinor }) => paymentMinor > 0)
                                                    .map(({ debtId, paymentMinor }) => (
                                                        <div
                                                            key={debtId}
                                                            className='flex flex-wrap justify-between gap-x-3 gap-y-1'
                                                        >
                                                            <dt className='text-muted-foreground min-w-0 wrap-anywhere'>
                                                                {debtNames.get(debtId)}
                                                            </dt>
                                                            <dd className='font-medium whitespace-nowrap tabular-nums'>
                                                                {money(paymentMinor)}
                                                            </dd>
                                                        </div>
                                                    ))}
                                            </dl>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                </div>
                <div className='flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-5'>
                    <output className='text-muted-foreground text-xs'>
                        Showing payments {page * monthsPerPage + 1}–
                        {page * monthsPerPage + visibleMonths.length} of {months.length}
                    </output>
                    {page < pageCount - 1 && (
                        <Button
                            size='sm'
                            variant='outline'
                            className='pointer-coarse:min-h-11'
                            onClick={jumpToPayoff}
                        >
                            Jump to payoff
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
