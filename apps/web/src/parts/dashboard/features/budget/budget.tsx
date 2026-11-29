import { Card, CardTitle, CardHeader, CardContent } from '@kivo/ui/primitive/card';

import { formatMoney } from '../../helpers/finance';
import { HouseholdContributions } from '../contributions';
import type { DashboardData } from '../../helpers/finance';
import { getMonthlySpending } from '../../helpers/monthly-spending';
import { ExpenseCategoryBadge } from '../expenses/components/expense-category';

import { MonthlyPlan } from './components/monthly-plan';

interface Props {
    data: DashboardData;
    family: DashboardData;
    month: string;
    onContribution: (amountMinor: number) => void;
}

export function Budget({ data, month, family, onContribution }: Props) {
    const isHousehold = data.workspace.kind === 'household';
    const { budget, remaining, budgetSpent, budgetBreakdown } = getMonthlySpending(
        data,
        family,
        month,
    );

    return (
        <div className='@container'>
            <div className='grid items-start gap-5 @min-[42rem]:grid-cols-2'>
                <MonthlyPlan
                    budget={budget}
                    remaining={remaining}
                    budgetSpent={budgetSpent}
                    workspace={data.workspace}
                />
                <Card
                    size='sm'
                    variant='outline'
                    className={isHousehold ? '@min-[42rem]:row-span-2' : undefined}
                >
                    <CardHeader>
                        <CardTitle>
                            <h2>Spending by category</h2>
                        </CardTitle>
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
                {isHousehold && (
                    <HouseholdContributions data={data} month={month} onChange={onContribution} />
                )}
            </div>
        </div>
    );
}
