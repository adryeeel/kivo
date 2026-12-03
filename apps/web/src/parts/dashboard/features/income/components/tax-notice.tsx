import { cn } from '@kivo/ui/lib/utils';
import { Button } from '@kivo/ui/primitive/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@kivo/ui/primitive/collapsible';

import { formatMoney } from '@/parts/dashboard/helpers/finance';
import type { DashboardData } from '@/parts/dashboard/helpers/finance';

import type { TaxNotice } from '../helpers/income';
import { taxStatus, outstandingTax } from '../helpers/income';

interface Props {
    data: DashboardData;
    notice: TaxNotice;
    onPayment: (notice: TaxNotice, trigger: HTMLButtonElement) => void;
}

export function TaxNoticeRow({ data, notice, onPayment }: Props) {
    const remaining = outstandingTax(notice);
    const status = taxStatus(notice, data.asOf);
    const linked = data.income.find((item) => item.id === notice.incomeId);
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const dateLabel = (date: string) =>
        new Intl.DateTimeFormat(data.workspace.locale, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
        }).format(new Date(`${date}T12:00:00Z`));
    const openPayment = (event: React.MouseEvent<HTMLButtonElement>) =>
        onPayment(notice, event.currentTarget);

    return (
        <li className='flex flex-col gap-3 py-4 first:pt-0 last:pb-0'>
            <div className='flex flex-wrap items-start justify-between gap-2'>
                <div className='flex min-w-0 flex-col gap-1'>
                    <h3
                        id={`tax-notice-${notice.id}`}
                        tabIndex={-1}
                        className='focus-visible:outline-ring scroll-mt-24 text-sm font-medium outline-offset-2 focus-visible:outline-2'
                    >
                        {notice.description}
                    </h3>
                    <p className='text-muted-foreground text-sm'>
                        {notice.kind === 'ss' ? 'SS · Segurança Social' : 'IRS · Income tax'} · Due{' '}
                        {dateLabel(notice.dueDate)}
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
                    <dt className='text-muted-foreground'>Outstanding</dt>
                    <dd className='font-heading text-xl font-semibold tabular-nums'>
                        {money(remaining)}
                    </dd>
                </div>
                <div className='flex flex-col gap-1'>
                    <dt className='text-muted-foreground'>Paid so far</dt>
                    <dd className='font-medium tabular-nums'>
                        {money(notice.amountMinor - remaining)}
                    </dd>
                </div>
            </dl>
            <Collapsible className='rounded-lg border px-3 text-sm'>
                <CollapsibleTrigger>Notice & payment history</CollapsibleTrigger>
                <CollapsibleContent className='grid gap-3 border-t py-3'>
                    <p className='text-muted-foreground text-sm'>
                        Related income: {linked?.description ?? 'General or annual assessment'}.
                    </p>
                    {notice.payments.length > 0 && (
                        <ul
                            className='text-muted-foreground flex flex-col gap-1 text-sm'
                            aria-label={`Payments for ${notice.description}`}
                        >
                            {notice.payments.map((payment) => (
                                <li
                                    key={payment.id}
                                    className='flex flex-wrap justify-between gap-2'
                                >
                                    <span>{dateLabel(payment.date)}</span>
                                    <span className='tabular-nums'>
                                        {money(payment.amountMinor)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </CollapsibleContent>
            </Collapsible>
            {remaining > 0 && (
                <Button
                    variant='outline'
                    className='w-fit max-w-full whitespace-normal'
                    aria-label={`Record payment for ${notice.description}`}
                    onClick={openPayment}
                >
                    Record payment
                </Button>
            )}
        </li>
    );
}
