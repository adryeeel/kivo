import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import { categoryIcons } from '@/parts/dashboard/const/navigation';
import { formatMoney, formatMonth } from '@/parts/dashboard/helpers/finance';
import { getExpenseBreakdown } from '@/parts/dashboard/helpers/monthly-spending';
import type { Expense, Category, DashboardData } from '@/parts/dashboard/helpers/finance';

interface Props {
    month: string;
    expenses: Expense[];
    category: Category | 'all';
    workspace: DashboardData['workspace'];
    onCategoryChange: (category: Category | 'all') => void;
}

export function PersonalExpenseSummary({
    month,
    expenses,
    category,
    workspace,
    onCategoryChange,
}: Props) {
    const total = expenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const average = expenses.length ? Math.round(total / expenses.length) : 0;
    const breakdown = getExpenseBreakdown(expenses);
    const percent = new Intl.NumberFormat(workspace.locale, { style: 'percent' });
    const money = (amount: number) => formatMoney(amount, workspace);

    return (
        <aside aria-label='Personal spending summary' className='flex min-w-0 flex-col gap-5'>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2'>Personal spending</CardTitle>
                    <CardDescription>{formatMonth(month, workspace.locale)}</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className='font-heading text-3xl font-semibold tracking-tight wrap-anywhere tabular-nums'>
                        {money(total)}
                    </p>
                    <dl className='mt-4 grid grid-cols-2 gap-3 border-t pt-4'>
                        <div>
                            <dt className='text-muted-foreground text-xs'>Transactions</dt>
                            <dd className='mt-1 font-medium tabular-nums'>{expenses.length}</dd>
                        </div>
                        <div>
                            <dt className='text-muted-foreground text-xs'>Average expense</dt>
                            <dd className='mt-1 font-medium wrap-anywhere tabular-nums'>
                                {money(average)}
                            </dd>
                        </div>
                    </dl>
                </CardContent>
            </Card>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2'>Private spending by category</CardTitle>
                    <CardDescription>Share of private spending</CardDescription>
                </CardHeader>
                <CardContent>
                    {breakdown.length ? (
                        <ul className='-mx-2 flex flex-col gap-1'>
                            {breakdown.map(({ name, amount }) => {
                                const Icon = categoryIcons[name];
                                const share = total > 0 ? Math.min(amount / total, 1) : 0;
                                const selected = name === category;
                                const toggleCategory = () =>
                                    onCategoryChange(selected ? 'all' : name);

                                return (
                                    <li key={name}>
                                        <button
                                            type='button'
                                            aria-pressed={selected}
                                            onClick={toggleCategory}
                                            className='group focus-visible:outline-ring aria-pressed:bg-primary/10 flex w-full flex-col gap-2 rounded-lg px-2 py-2 text-left outline-offset-2'
                                        >
                                            <span className='flex flex-wrap items-center justify-between gap-x-3 gap-y-1'>
                                                <span className='flex min-w-0 items-center gap-2 font-medium group-hover:underline group-hover:underline-offset-4'>
                                                    <Icon
                                                        aria-hidden='true'
                                                        className='text-muted-foreground size-4 shrink-0'
                                                    />
                                                    <span className='sr-only'>Filter by </span>
                                                    {name}
                                                </span>
                                                <span className='font-medium wrap-anywhere tabular-nums'>
                                                    {money(amount)}
                                                </span>
                                            </span>
                                            <span
                                                className='flex items-center gap-3'
                                                aria-hidden='true'
                                            >
                                                <span className='bg-muted h-1.5 flex-1 overflow-hidden rounded-full'>
                                                    <span
                                                        className='bg-primary block h-full rounded-full'
                                                        style={{ width: `${share * 100}%` }}
                                                    />
                                                </span>
                                                <span className='text-muted-foreground min-w-9 text-right text-xs tabular-nums'>
                                                    {percent.format(share)}
                                                </span>
                                            </span>
                                            <span className='sr-only'>
                                                {percent.format(share)} of monthly spending
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className='text-muted-foreground'>No spending recorded this month.</p>
                    )}
                </CardContent>
            </Card>
        </aside>
    );
}
