import { formatMoney } from '@dashboard/utils/money';
import { getMonthlySpending } from '@dashboard/helpers/monthly-spending';
import type { Category, DashboardData, HouseholdShares } from '@dashboard/model';

import { Card, CardTitle, CardHeader, CardContent } from '@kivo/ui/primitive/card';

import { Expenses } from './expenses';
import { ExpenseCategoryBadge } from './components/expense-category';
import { PersonalMonthlyPlan } from './components/personal-monthly-plan';
import { PersonalExpenseSummary } from './components/personal-expense-summary';

interface Props {
    data: DashboardData;
    shares: HouseholdShares;
    listKey?: string;
    month: string;
    category: Category | 'all';
    onCategoryChange: (category: Category | 'all') => void;
}

export function PersonalExpenses({
    data,
    month,
    shares,
    listKey,
    category,
    onCategoryChange,
}: Props) {
    const { budget, remaining, budgetSpent, budgetBreakdown, currentExpenses } = getMonthlySpending(
        data,
        shares,
        month,
    );

    return (
        <div className='@container'>
            <div className='grid min-w-0 items-start gap-5 @min-[64rem]:grid-cols-[minmax(18rem,1fr)_minmax(0,2fr)] @min-[64rem]:grid-rows-[auto_auto_1fr]'>
                <PersonalMonthlyPlan
                    budget={budget}
                    remaining={remaining}
                    budgetSpent={budgetSpent}
                    workspace={data.workspace}
                />
                <div className='min-w-0 @min-[64rem]:col-start-2 @min-[64rem]:row-span-3 @min-[64rem]:row-start-1'>
                    <Expenses
                        key={listKey}
                        data={data}
                        month={month}
                        expanded
                        category={category}
                        onCategoryChange={onCategoryChange}
                    />
                </div>
                <section aria-label='Budget by category'>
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
                                <p className='text-muted-foreground text-sm'>
                                    No spending this month.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </section>
                <PersonalExpenseSummary
                    month={month}
                    expenses={currentExpenses}
                    category={category}
                    workspace={data.workspace}
                    onCategoryChange={onCategoryChange}
                />
            </div>
        </div>
    );
}
