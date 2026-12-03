import type { Route } from 'next';
import type { DashboardData } from '@dashboard/finance';
import { DashboardButtonLink } from '@dashboard/navigation';
import { formatMoney, formatMonth } from '@dashboard/finance';
import { debtMonth, projectDebt } from '@dashboard/debts/helpers/debt';

import {
    Card,
    CardTitle,
    CardHeader,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

export function DebtOverview({ data, viewHref }: { data: DashboardData; viewHref: Route }) {
    const total = data.debts.reduce((sum, debt) => sum + debt.balanceMinor, 0);
    const projection = total > 0 ? projectDebt(data.debts, data.debtPlan) : null;

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle as='h2'>Your way to debt-free</CardTitle>
                <CardDescription>Personal borrowing · Only you</CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-3'>
                <p className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                    {formatMoney(total, data.workspace)}
                </p>
                <p className='text-muted-foreground text-sm'>
                    Outstanding across {data.debts.filter((debt) => debt.balanceMinor > 0).length}{' '}
                    debts
                </p>
                {projection?.status === 'paid-off' && (
                    <p className='text-sm leading-6'>
                        Estimated payoff in{' '}
                        <span className='font-medium'>
                            {formatMonth(
                                debtMonth(data.asOf, projection.months.length),
                                data.workspace.locale,
                            )}
                        </span>{' '}
                        at {formatMoney(data.debtPlan.monthlyBudgetMinor, data.workspace)} / month.
                    </p>
                )}
            </CardContent>
            <CardFooter>
                <DashboardButtonLink size='sm' variant='outline' href={viewHref}>
                    View payoff plan
                </DashboardButtonLink>
            </CardFooter>
        </Card>
    );
}
