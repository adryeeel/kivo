import { Badge } from '@kivo/ui/primitive/badge';
import { Button } from '@kivo/ui/primitive/button';
import { Progress } from '@kivo/ui/primitive/progress';
import { Separator } from '@kivo/ui/primitive/separator';
import { CheckIcon, CircleAlertIcon, TriangleAlertIcon } from '@kivo/ui/icons/symbols';
import {
    Card,
    CardTitle,
    CardHeader,
    CardFooter,
    CardAction,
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
    const { workspace } = data;
    const income = data.income.filter((item) => item.date.startsWith(`${month}-`));
    const received = income.reduce((sum, item) => sum + incomeAfterWithholding(item), 0);
    const gross = income.reduce((sum, item) => sum + item.grossMinor, 0);
    const notices = data.taxNotices.filter((notice) => notice.dueDate.startsWith(`${month}-`));
    let due = 0;
    let overdue = false;
    for (const notice of notices) {
        const outstanding = outstandingTax(notice);
        due += outstanding;
        overdue ||= outstanding > 0 && notice.dueDate < data.asOf;
    }

    return (
        <section aria-label='Income & taxes'>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2'>Income & taxes</CardTitle>
                    <CardDescription>{formatMonth(month, workspace.locale)}</CardDescription>
                    <CardAction className='-mt-1.5 -mr-3'>
                        <Button variant='ghost' aria-label='View income & taxes' onClick={onView}>
                            View income
                        </Button>
                    </CardAction>
                </CardHeader>
                <CardContent className='flex flex-col gap-4'>
                    {income.length > 0 ? (
                        <>
                            <div>
                                <p className='text-muted-foreground text-sm'>Recorded take-home</p>
                                <p className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                                    {formatMoney(received, workspace)}
                                </p>
                            </div>
                            <div className='flex flex-col gap-2'>
                                <Progress
                                    value={received}
                                    max={gross}
                                    aria-label='Share of gross income after SS and IRS withholding'
                                    aria-valuetext={`${formatMoney(received, workspace)} of ${formatMoney(gross, workspace)}`}
                                />
                                <dl className='flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs tabular-nums [&>div]:flex [&>div]:flex-wrap [&>div]:gap-x-1.5'>
                                    <div>
                                        <dt className='text-muted-foreground'>Gross</dt>
                                        <dd className='font-medium'>
                                            {formatMoney(gross, workspace)}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className='text-muted-foreground'>SS/IRS withheld</dt>
                                        <dd className='font-medium'>
                                            {formatMoney(gross - received, workspace)}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </>
                    ) : (
                        <p className='text-muted-foreground'>No income recorded for this month.</p>
                    )}
                    <Separator />
                    <div className='flex flex-wrap items-center justify-between gap-x-3 gap-y-2'>
                        <div className='min-w-0'>
                            <p className='font-medium'>Tax notices this month</p>
                            <p className='text-muted-foreground text-xs tabular-nums'>
                                {due > 0
                                    ? `${formatMoney(due, workspace)} still to pay`
                                    : notices.length > 0
                                      ? 'All notices are paid'
                                      : 'No notices due'}
                            </p>
                        </div>
                        {overdue ? (
                            <Badge variant='destructive'>
                                <TriangleAlertIcon aria-hidden='true' />
                                Has overdue
                            </Badge>
                        ) : due > 0 ? (
                            <Badge className='bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200'>
                                <CircleAlertIcon aria-hidden='true' />
                                Due
                            </Badge>
                        ) : notices.length > 0 ? (
                            <Badge className='bg-primary/8 text-primary'>
                                <CheckIcon aria-hidden='true' />
                                Paid
                            </Badge>
                        ) : null}
                    </div>
                </CardContent>
                <CardFooter className='justify-end'>
                    <Button
                        variant='ghost'
                        className='text-muted-foreground -mr-3'
                        onClick={onFamily}
                    >
                        View family expenses
                    </Button>
                </CardFooter>
            </Card>
        </section>
    );
}
