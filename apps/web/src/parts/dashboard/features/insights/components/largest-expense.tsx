import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import { formatMoney } from '../../../helpers/finance';
import type { DashboardData } from '../../../helpers/finance';
import type { getSpendingInsights } from '../helpers/get-spending-insights';

interface Props {
    data: DashboardData;
    insights: ReturnType<typeof getSpendingInsights>;
}

export function LargestExpense({ data, insights }: Props) {
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const { total, largest } = insights;
    if (!largest) return null;

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle>
                    <h2>Biggest expense</h2>
                </CardTitle>
                <CardDescription>
                    The single payment with the most weight this month.
                </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-4'>
                <div className='flex flex-col gap-2'>
                    <p className='font-medium'>{largest.description}</p>
                    <p className='font-heading text-xl font-semibold tracking-tight tabular-nums'>
                        {money(largest.amountMinor)}
                    </p>
                    <p className='text-muted-foreground text-sm'>
                        {Math.round((largest.amountMinor / total) * 100)}% of spending ·{' '}
                        {largest.category}
                    </p>
                </div>
                <p className='text-muted-foreground border-t pt-4 text-sm leading-6'>
                    {data.workspace.kind === 'personal'
                        ? 'These insights cover your private expense ledger. Your budget also includes your share of family expenses.'
                        : 'These insights show the full family payments. Your individual share is shown in Overview.'}
                </p>
            </CardContent>
        </Card>
    );
}
