import type { Route } from 'next';
import type { DashboardData } from '@dashboard/finance';
import { DashboardButtonLink } from '@dashboard/navigation';
import { formatMoney, formatMonth } from '@dashboard/finance';
import { outstandingTax, incomeAfterWithholding } from '@dashboard/income/helpers/income';

import {
    Card,
    CardTitle,
    CardHeader,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

export function IncomeOverview({
    data,
    month,
    viewHref,
    familyHref,
}: {
    data: DashboardData;
    month: string;
    viewHref: Route;
    familyHref: Route;
}) {
    const income = data.income.filter((item) => item.date.startsWith(`${month}-`));
    const received = income.reduce((sum, item) => sum + incomeAfterWithholding(item), 0);
    const due = data.taxNotices
        .filter((notice) => notice.dueDate.startsWith(`${month}-`))
        .reduce((sum, notice) => sum + outstandingTax(notice), 0);

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle as='h2'>Income & taxes</CardTitle>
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
                <DashboardButtonLink size='sm' variant='outline' href={viewHref}>
                    View income & taxes
                </DashboardButtonLink>
                <DashboardButtonLink size='sm' variant='ghost' href={familyHref}>
                    View family expenses
                </DashboardButtonLink>
            </CardFooter>
        </Card>
    );
}
