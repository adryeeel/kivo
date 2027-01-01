import { useId, useRef, useState } from 'react';
import { dashboardHref } from '@dashboard/routes';
import { formatMoney } from '@dashboard/utils/money';
import { formatMonth } from '@dashboard/utils/month';
import { DashboardLink } from '@dashboard/navigation';
import type { DashboardData } from '@dashboard/model';

import { cn } from '@kivo/ui/lib/utils';
import { ChevronRightIcon } from '@kivo/ui/icons/symbols';
import { Card, CardTitle, CardHeader, CardContent } from '@kivo/ui/primitive/card';

import type { getOverviewHistory } from '../helpers/get-overview-history';

interface Props {
    points: ReturnType<typeof getOverviewHistory>;
    workspace: DashboardData['workspace'];
}

export function ExpenseHistory({ points, workspace }: Props) {
    const group = useId();
    const pinned = useRef(false);
    const [selected, setSelected] = useState('');
    const point = points.find((item) => item.month === selected) ?? points.at(-1);
    const money = (amount: number) => formatMoney(amount, workspace);
    const label = (value: string) => formatMonth(value, workspace.locale);
    const monthFormat = new Intl.DateTimeFormat(workspace.locale, {
        month: 'short',
        timeZone: 'UTC',
    });
    const max = Math.max(1, ...points.map((item) => Math.max(item.agreed ?? 0, item.spending)));
    const step = 10 ** Math.floor(Math.log10(max / 4));
    const ceiling = Math.ceil(max / (4 * step)) * 4 * step;
    const percent = (value: number) => `${(100 * value) / ceiling}%`;
    const tickFormat = new Intl.NumberFormat(workspace.locale, {
        style: 'currency',
        notation: 'compact',
        maximumFractionDigits: 2,
        currency: workspace.currency,
    });
    const explore = (event: React.PointerEvent<HTMLFieldSetElement>) => {
        if (event.pointerType === 'touch' ? !event.buttons : pinned.current) return;
        const { left, width } = event.currentTarget.getBoundingClientRect();
        const index = Math.floor(((event.clientX - left) / width) * points.length);
        if (points[index]) setSelected(points[index].month);
    };

    return (
        <Card size='sm' variant='outline' className='@container'>
            <CardHeader>
                <CardTitle as='h2'>Expense history</CardTitle>
            </CardHeader>
            <CardContent>
                {point ? (
                    <figure
                        aria-label='Monthly spending and agreed contributions'
                        className='grid gap-5'
                    >
                        <div className='flex flex-wrap items-center justify-between gap-2'>
                            <div>
                                <p className='text-muted-foreground text-sm'>
                                    {label(point.month)} spending
                                </p>
                                <p className='font-heading text-3xl font-bold tracking-tight tabular-nums'>
                                    {money(point.spending)}
                                </p>
                            </div>
                            <DashboardLink
                                className='text-primary focus-visible:outline-ring flex min-h-10 items-center gap-1 rounded-md text-sm font-medium hover:underline'
                                href={dashboardHref('family', 'expenses', point.month)}
                            >
                                View {monthFormat.format(new Date(point.month + '-01T12:00:00Z'))}{' '}
                                expenses
                                <ChevronRightIcon className='size-4' aria-hidden='true' />
                            </DashboardLink>
                        </div>
                        <div className='relative mt-2 mb-7 h-44 @min-[28rem]:h-52'>
                            <div
                                aria-hidden='true'
                                className='pointer-events-none absolute inset-0'
                            >
                                {[0, 1, 2, 3, 4].map((tick) => (
                                    <div
                                        key={tick}
                                        className='text-muted-foreground absolute inset-x-0 flex -translate-y-1/2 items-center text-xs'
                                        style={{ top: `${tick * 25}%` }}
                                    >
                                        <span className='w-14 shrink-0'>
                                            {tickFormat.format((ceiling * (4 - tick)) / 400)}
                                        </span>
                                        <span className='flex-1 border-t border-dashed' />
                                    </div>
                                ))}
                            </div>
                            <fieldset
                                aria-label='Family expense history'
                                onPointerMove={explore}
                                onPointerLeave={() => {
                                    pinned.current = false;
                                }}
                                className='relative ml-14 flex h-full min-w-0 [touch-action:pan-y_pinch-zoom]'
                            >
                                {points.map((item) => {
                                    const active = point.month === item.month;
                                    const name = monthFormat.format(
                                        new Date(item.month + '-01T12:00:00Z'),
                                    );
                                    return (
                                        <label
                                            key={item.month}
                                            className='relative flex min-w-0 flex-1 cursor-pointer justify-center'
                                        >
                                            <input
                                                type='radio'
                                                name={group}
                                                aria-label={label(item.month)}
                                                checked={active}
                                                onClick={() => {
                                                    pinned.current = true;
                                                }}
                                                onChange={() => setSelected(item.month)}
                                                className='peer sr-only'
                                            />
                                            <span
                                                className={cn(
                                                    'peer-focus-visible:outline-ring relative flex h-full w-[55%] max-w-24 flex-col justify-end rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4',
                                                    !active && 'opacity-55',
                                                )}
                                            >
                                                <span
                                                    className='rounded-t-md bg-[#6ccfb4] dark:bg-[#a1e8d5]'
                                                    style={{ height: percent(item.oneOff ?? 0) }}
                                                />
                                                <span
                                                    className={cn(
                                                        'bg-primary dark:bg-[#319b81]',
                                                        !item.oneOff && 'rounded-t-md',
                                                    )}
                                                    style={{ height: percent(item.recurring ?? 0) }}
                                                />
                                                {item.agreed !== null &&
                                                    item.agreed !== undefined && (
                                                        <span
                                                            className='bg-chart-2 ring-card absolute -inset-x-1 h-0.5 ring-1'
                                                            style={{ bottom: percent(item.agreed) }}
                                                        />
                                                    )}
                                            </span>
                                            <span
                                                className={cn(
                                                    'absolute top-full mt-2 text-xs',
                                                    active
                                                        ? 'text-primary font-bold'
                                                        : 'text-muted-foreground',
                                                )}
                                            >
                                                {name}
                                            </span>
                                        </label>
                                    );
                                })}
                            </fieldset>
                        </div>
                        {/* The monthly readout includes a definition list. */}
                        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
                        <div role='status' className='border-t pt-4'>
                            <span className='sr-only'>
                                {label(point.month)} total spent {money(point.spending)}
                            </span>
                            <dl className='grid gap-2 @min-[30rem]:grid-cols-3'>
                                {[
                                    {
                                        value: point.recurring,
                                        label: 'Recurring bills',
                                        color: 'bg-primary dark:bg-[#319b81]',
                                    },
                                    {
                                        value: point.oneOff,
                                        label: 'One-off expenses',
                                        color: 'bg-[#6ccfb4] dark:bg-[#a1e8d5]',
                                    },
                                    {
                                        value: point.agreed,
                                        color: 'bg-chart-2 h-0.5',
                                        label: 'Agreed contributions',
                                    },
                                ].map((row) => (
                                    <div
                                        key={row.label}
                                        className='flex flex-wrap items-center justify-between gap-1.5 @min-[30rem]:block'
                                    >
                                        <dt className='text-muted-foreground flex items-center gap-2 text-[0.8125rem]'>
                                            <span
                                                className={cn(
                                                    'size-2.5 shrink-0 rounded-xs',
                                                    row.color,
                                                )}
                                            />
                                            {row.label}
                                        </dt>
                                        <dd className='font-semibold tabular-nums @min-[30rem]:mt-1 @min-[30rem]:pl-[1.125rem]'>
                                            {row.value == null ? 'Not set' : money(row.value)}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                        <ul className='sr-only'>
                            {points.map((item) => (
                                <li key={item.month}>
                                    {label(item.month)}: total spent {money(item.spending)},
                                    recurring bills {money(item.recurring ?? 0)}, one-off expenses{' '}
                                    {money(item.oneOff ?? 0)}, agreed contributions{' '}
                                    {item.agreed == null ? 'not set' : money(item.agreed)}.
                                </li>
                            ))}
                        </ul>
                    </figure>
                ) : (
                    <p className='text-muted-foreground'>No recorded history for this period.</p>
                )}
            </CardContent>
        </Card>
    );
}
