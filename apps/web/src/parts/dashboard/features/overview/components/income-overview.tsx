import { Button } from '@kivo/ui/primitive/button';
import { Progress } from '@kivo/ui/primitive/progress';
import {
    Card,
    CardTitle,
    CardHeader,
    CardAction,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import type { DashboardData } from '../../../helpers/finance';
import { formatMoney, formatMonth } from '../../../helpers/finance';
import { incomeAfterWithholding } from '../../income/helpers/income';
import type { getMonthlyTaxNotices } from '../../income/helpers/income';

import { PaymentReminder } from './payment-reminder';

export function IncomeOverview({
    data,
    month,
    onView,
    onReview,
    taxNotices,
}: {
    data: DashboardData;
    month: string;
    taxNotices: ReturnType<typeof getMonthlyTaxNotices>;
    onView: () => void;
    onReview: (noticeId: string) => void;
}) {
    const { workspace } = data;
    const income = data.income.filter((item) => item.date.startsWith(`${month}-`));
    const received = income.reduce((sum, item) => sum + incomeAfterWithholding(item), 0);
    const gross = income.reduce((sum, item) => sum + item.grossMinor, 0);
    const { due, count, overdue, firstOutstanding, outstandingCount } = taxNotices;
    const otherNotices = outstandingCount - 1;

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
                    {firstOutstanding ? (
                        <PaymentReminder
                            status={overdue ? 'overdue' : 'due'}
                            title='Tax payments due'
                            detail={`${firstOutstanding.description}${otherNotices > 0 ? ` +${otherNotices} more` : ''}${overdue ? ' · Overdue' : ''}`}
                            review={{
                                onClick: () => onReview(firstOutstanding.id),
                                label: `Review tax notice: ${firstOutstanding.description}`,
                            }}
                            amount={formatMoney(due, workspace)}
                        />
                    ) : count > 0 ? (
                        <PaymentReminder
                            status='paid'
                            title='Tax notices paid'
                            detail={`${count} ${count === 1 ? 'notice' : 'notices'} settled`}
                        />
                    ) : (
                        <p className='text-muted-foreground text-sm'>No notices due</p>
                    )}
                </CardContent>
            </Card>
        </section>
    );
}
