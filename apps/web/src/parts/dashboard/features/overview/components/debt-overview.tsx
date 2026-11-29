import { Button } from '@kivo/ui/primitive/button';
import {
    Card,
    CardTitle,
    CardHeader,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import type { DashboardData } from '../../../helpers/finance';
import { debtMonth, projectDebt } from '../../debts/helpers/debt';
import { formatMoney, formatMonth } from '../../../helpers/finance';

export function DebtOverview({ data, onView }: { data: DashboardData; onView: () => void }) {
    const total = data.debts.reduce((sum, debt) => sum + debt.balanceMinor, 0);
    const projection = total > 0 ? projectDebt(data.debts, data.debtPlan) : null;

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle>
                    <h2>Your way to debt-free</h2>
                </CardTitle>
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
                <Button size='sm' variant='outline' onClick={onView}>
                    View payoff plan
                </Button>
            </CardFooter>
        </Card>
    );
}
