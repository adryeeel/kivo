import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import type { DashboardData } from '../../../helpers/finance';
import { getMonthExpenses, getPreviousMonth } from '../../../helpers/monthly-spending';

import { SpendingChart } from './spending-chart';

interface Props {
    data: DashboardData;
    month: string;
}

export function SpendingTrend({ data, month }: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const currentExpenses = getMonthExpenses(data.expenses, month);
    const previousExpenses = getMonthExpenses(data.expenses, getPreviousMonth(month));

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle>
                    <h2>Spending trend</h2>
                </CardTitle>
                <CardDescription>
                    {isPersonal
                        ? 'Private expenses through each day.'
                        : 'Shared expenses through each day.'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <SpendingChart
                    key={`${data.workspace.id}-${month}`}
                    expenses={currentExpenses}
                    previous={previousExpenses}
                    month={month}
                    data={data}
                />
            </CardContent>
        </Card>
    );
}
