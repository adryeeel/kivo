import { formatMoney } from '@dashboard/utils/money';
import type { DashboardData } from '@dashboard/model';

import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

interface Props {
    workspace: DashboardData['workspace'];
    budget: number;
    remaining: number;
    budgetSpent: number;
}

export function PersonalMonthlyPlan({ budget, workspace, remaining, budgetSpent }: Props) {
    const money = (amount: number) => formatMoney(amount, workspace);
    const remainingLabel = `${money(Math.abs(remaining))} ${remaining < 0 ? 'over budget' : 'left'}`;

    return (
        <Card
            size='sm'
            variant='outline'
            className='from-primary/8 bg-linear-to-r to-transparent to-75%'
        >
            <CardHeader>
                <CardTitle as='h2'>Your monthly plan</CardTitle>
                <CardDescription>Your private expenses and your own family shares.</CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-5'>
                <dl className='flex flex-col gap-1'>
                    <dt className='text-muted-foreground text-sm'>Monthly budget</dt>
                    <dd className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                        {budget > 0 ? money(budget) : 'Not set'}
                    </dd>
                </dl>
                {budget > 0 ? (
                    <Progress
                        value={Math.min(budgetSpent, budget)}
                        max={budget}
                        aria-valuetext={remainingLabel}
                    >
                        <ProgressLabel>{money(budgetSpent)} spent</ProgressLabel>
                        <ProgressValue>{() => remainingLabel}</ProgressValue>
                    </Progress>
                ) : (
                    <p className='text-muted-foreground text-sm'>{money(budgetSpent)} spent</p>
                )}
            </CardContent>
        </Card>
    );
}
