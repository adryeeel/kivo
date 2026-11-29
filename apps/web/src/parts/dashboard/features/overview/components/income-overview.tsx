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
import { formatMoney, formatMonth } from '../../../helpers/finance';
import { outstandingTax, incomeAfterWithholding } from '../../income/helpers/income';

export function IncomeOverview({
    data,
    month,
    onView,
    onFamily,
}: {
    data: DashboardData;
    month: string;
    onView: () => void;
    onFamily: () => void;
}) {
    const income = data.income.filter((item) => item.date.startsWith(`${month}-`));
    const received = income.reduce((sum, item) => sum + incomeAfterWithholding(item), 0);
    const due = data.taxNotices
        .filter((notice) => notice.dueDate.startsWith(`${month}-`))
        .reduce((sum, notice) => sum + outstandingTax(notice), 0);

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle>
                    <h2>Income & taxes</h2>
                </CardTitle>
                <CardDescription>Personal · Only you</CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-3'>
                <p className='font-heading text-2xl font-semibold tabular-nums'>
                    {formatMoney(received, data.workspace)}
                </p>
                <p className='text-muted-foreground text-sm'>
                    After recorded SS/IRS in {formatMonth(month, data.workspace.locale)}.
                </p>
                <p className='border-t pt-3 text-sm'>
                    {formatMoney(due, data.workspace)} still to pay on notices due this month.
                </p>
            </CardContent>
            <CardFooter className='flex flex-wrap gap-2'>
                <Button size='sm' variant='outline' onClick={onView}>
                    View income & taxes
                </Button>
                <Button size='sm' variant='ghost' onClick={onFamily}>
                    View family expenses
                </Button>
            </CardFooter>
        </Card>
    );
}
