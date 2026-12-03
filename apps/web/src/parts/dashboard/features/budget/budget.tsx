import type { ReactNode } from 'react';

import { Card, CardTitle, CardHeader, CardContent } from '@kivo/ui/primitive/card';

import { formatMoney } from '../../helpers/finance';
import { getMonthlySpending } from '../../helpers/monthly-spending';
import type { Category, DashboardData } from '../../helpers/finance';
import { ExpenseCategoryBadge } from '../expenses/components/expense-category';
import { PersonalExpenseSummary } from '../expenses/components/personal-expense-summary';

import { MonthlyPlan } from './components/monthly-plan';

interface Props {
    data: DashboardData;
    family: DashboardData;
    month: string;
    children?: ReactNode;
    category?: Category | 'all';
    onCategoryChange?: (category: Category | 'all') => void;
}

export function Budget({
    data,
    month,
    family,
    children,
    category = 'all',
    onCategoryChange,
}: Props) {
    const { budget, remaining, budgetSpent, budgetBreakdown, currentExpenses } = getMonthlySpending(
        data,
        family,
        month,
    );

    return (
        <div className='@container'>
            <div
                className={
                    children
                        ? 'grid min-w-0 items-start gap-5 @min-[64rem]:grid-cols-[minmax(18rem,1fr)_minmax(0,2fr)] @min-[64rem]:grid-rows-[auto_auto_1fr]'
                        : 'grid items-start gap-5 @min-[42rem]:grid-cols-2'
                }
            >
                <MonthlyPlan
                    budget={budget}
                    remaining={remaining}
                    budgetSpent={budgetSpent}
                    workspace={data.workspace}
                />
                {children && (
                    <div className='min-w-0 @min-[64rem]:col-start-2 @min-[64rem]:row-span-3 @min-[64rem]:row-start-1'>
                        {children}
                    </div>
                )}
                <Card size='sm' variant='outline'>
                    <CardHeader>
                        <CardTitle as='h2'>Budget by category</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {budgetBreakdown.length ? (
                            <ul className='divide-y'>
                                {budgetBreakdown.map(({ name, amount }) => (
                                    <li
                                        key={name}
                                        className='flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 text-sm first:pt-0 last:pb-0'
                                    >
                                        <ExpenseCategoryBadge category={name} />
                                        <span className='font-medium tabular-nums'>
                                            {formatMoney(amount, data.workspace)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className='text-muted-foreground text-sm'>No spending this month.</p>
                        )}
                    </CardContent>
                </Card>
                {onCategoryChange && (
                    <PersonalExpenseSummary
                        month={month}
                        expenses={currentExpenses}
                        category={category}
                        workspace={data.workspace}
                        onCategoryChange={onCategoryChange}
                    />
                )}
            </div>
        </div>
    );
}
