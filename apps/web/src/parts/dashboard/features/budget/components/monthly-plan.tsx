import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import { formatMoney } from '../../../helpers/finance';
import type { DashboardData } from '../../../helpers/finance';

interface Props {
    workspace: DashboardData['workspace'];
    budget: number;
    remaining: number;
    budgetSpent: number;
}

export function MonthlyPlan({ budget, workspace, remaining, budgetSpent }: Props) {
    const isPersonal = workspace.kind === 'personal';
    const money = (amount: number) => formatMoney(amount, workspace);
    const remainingLabel = `${money(Math.abs(remaining))} ${remaining < 0 ? 'over budget' : 'left'}`;

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle>
                    <h2>{isPersonal ? 'Your monthly plan' : 'Our monthly plan'}</h2>
                </CardTitle>
                <CardDescription>
                    {isPersonal
                        ? 'Your private expenses and your own family shares.'
                        : 'Your shared household spending limit.'}
                </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-5'>
                <dl className='flex flex-col gap-1'>
                    <dt className='text-muted-foreground text-sm'>Monthly budget</dt>
                    <dd className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                        {money(budget)}
                    </dd>
                </dl>
                <Progress
                    value={Math.min(budgetSpent, budget)}
                    max={budget || 1}
                    aria-valuetext={remainingLabel}
                >
                    <ProgressLabel>{money(budgetSpent)} spent</ProgressLabel>
                    <ProgressValue>{() => remainingLabel}</ProgressValue>
                </Progress>
            </CardContent>
        </Card>
    );
}
