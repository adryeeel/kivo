import { PiggyBankIcon } from '@kivo/ui/icons/symbols';
import { Separator } from '@kivo/ui/primitive/separator';
import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import { formatMoney } from '../../../helpers/finance';
import type { DashboardData } from '../../../helpers/finance';
import { getMonthlySpending } from '../../../helpers/monthly-spending';

interface Props {
    data: DashboardData;
    family: DashboardData;
    month: string;
}

export function MonthlyPlan({ data, month, family }: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const { budget, remaining, budgetSpent, budgetBreakdown } = getMonthlySpending(
        data,
        family,
        month,
    );
    const money = (amount: number) => formatMoney(amount, data.workspace);

    return (
        <Card size='sm' variant='outline' className='max-w-3xl'>
            <CardHeader>
                <CardTitle>
                    <h2>{isPersonal ? 'Your monthly plan' : 'Our monthly plan'}</h2>
                </CardTitle>
                <CardDescription>
                    {isPersonal
                        ? 'Your private expenses and your own family shares.'
                        : 'A shared monthly limit for this sample household.'}
                </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-7'>
                <div className='flex items-center gap-4'>
                    <span className='bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-lg'>
                        <PiggyBankIcon className='size-6' aria-hidden='true' />
                    </span>
                    <div>
                        <p className='text-muted-foreground text-sm'>Monthly budget</p>
                        <p className='font-heading text-3xl font-semibold tabular-nums'>
                            {money(budget)}
                        </p>
                    </div>
                </div>
                <Progress value={Math.min(budgetSpent, budget)} max={budget}>
                    <ProgressLabel>{money(budgetSpent)} spent</ProgressLabel>
                    <ProgressValue>
                        {() =>
                            `${money(Math.abs(remaining))} ${remaining < 0 ? 'over budget' : 'left'}`
                        }
                    </ProgressValue>
                </Progress>
                <Separator />
                <ul className='flex flex-col gap-5'>
                    {budgetBreakdown.map(({ name, amount }) => (
                        <li key={name} className='flex justify-between gap-4 text-sm'>
                            <span>{name}</span>
                            <span className='tabular-nums'>{money(amount)}</span>
                        </li>
                    ))}
                </ul>
                <p className='text-muted-foreground text-sm leading-6'>
                    This is a spending plan, not your bank balance. Goal contributions and payments
                    between family members aren’t counted as spending. Budget editing will be
                    available when accounts are connected.
                </p>
            </CardContent>
        </Card>
    );
}
