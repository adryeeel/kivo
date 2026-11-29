import type { DashboardData } from '../../../helpers/finance';
import { formatMoney, formatMonth } from '../../../helpers/finance';
import { outstandingTax, incomeAfterWithholding } from '../helpers/income';

interface Props {
    data: DashboardData;
    month: string;
}

export function IncomeSummary({ data, month }: Props) {
    const income = data.income
        .filter((item) => item.date.startsWith(`${month}-`))
        .toSorted((a, b) => b.date.localeCompare(a.date));
    const notices = data.taxNotices.toSorted((a, b) => a.dueDate.localeCompare(b.dueDate));
    const gross = income.reduce((sum, item) => sum + item.grossMinor, 0);
    const after = income.reduce((sum, item) => sum + incomeAfterWithholding(item), 0);
    const due = notices.reduce((sum, notice) => sum + outstandingTax(notice), 0);
    const money = (amount: number) => formatMoney(amount, data.workspace);

    return (
        <dl className='bg-card grid gap-x-6 gap-y-4 rounded-xl border p-5 sm:grid-cols-3'>
            <div className='flex flex-col gap-2 border-b pb-4 sm:border-0 sm:pb-0'>
                <dt className='text-muted-foreground text-sm'>After SS/IRS</dt>
                <dd className='font-heading text-[clamp(1.5rem,8vw,2.25rem)] font-semibold tracking-tight tabular-nums sm:text-3xl'>
                    {money(after)}
                </dd>
                <dd className='text-muted-foreground text-sm'>
                    {money(gross - after)} withheld this month
                </dd>
            </div>
            <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 sm:flex-col sm:items-start sm:justify-start sm:gap-2'>
                <dt className='text-muted-foreground text-sm'>Gross income</dt>
                <dd className='font-heading text-lg font-semibold tabular-nums sm:text-2xl'>
                    {money(gross)}
                </dd>
                <dd className='text-muted-foreground hidden text-sm sm:block'>
                    {formatMonth(month, data.workspace.locale)}
                </dd>
            </div>
            <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 sm:flex-col sm:items-start sm:justify-start sm:gap-2'>
                <dt className='text-muted-foreground text-sm'>Unpaid taxes · All dates</dt>
                <dd className='font-heading text-lg font-semibold tabular-nums sm:text-2xl'>
                    {money(due)}
                </dd>
                <dd className='text-muted-foreground hidden text-sm sm:block'>
                    Notices only, excluding withholding
                </dd>
            </div>
        </dl>
    );
}
