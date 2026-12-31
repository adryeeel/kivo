import { formatMoney } from '@dashboard/utils/money';
import { formatMonth } from '@dashboard/utils/month';
import type { DashboardData } from '@dashboard/model';
import { outstandingTax, incomeAfterWithholding } from '@dashboard/income/helpers/income';

interface Props {
    data: DashboardData;
    month: string;
}

export function IncomeSummary({ data, month }: Props) {
    const income = data.income.filter((item) => item.date.startsWith(`${month}-`));
    const gross = income.reduce((sum, item) => sum + item.grossMinor, 0);
    const after = income.reduce((sum, item) => sum + incomeAfterWithholding(item), 0);
    const due = data.taxNotices.reduce((sum, notice) => sum + outstandingTax(notice), 0);
    const money = (amount: number) => formatMoney(amount, data.workspace);

    return (
        <dl className='bg-card from-primary/8 grid gap-x-6 gap-y-4 rounded-xl border bg-linear-to-r to-transparent to-65% p-5 shadow-xs sm:grid-cols-3'>
            <div className='flex flex-col gap-2 border-b pb-4 sm:border-0 sm:pb-0'>
                <dt className='text-muted-foreground text-sm'>After SS/IRS</dt>
                <dd className='font-heading text-[clamp(1.5rem,8vw,2.25rem)] font-semibold tracking-tight tabular-nums sm:text-3xl'>
                    {money(after)}
                </dd>
                <dd className='text-muted-foreground text-sm'>
                    {money(gross - after)} withheld this month
                </dd>
            </div>
            {(
                [
                    ['Gross income', gross, formatMonth(month, data.workspace.locale)],
                    ['Unpaid taxes · All dates', due, 'Notices only, excluding withholding'],
                ] as const
            ).map(([label, amount, note]) => (
                <div
                    key={label}
                    className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 sm:flex-col sm:items-start sm:justify-start sm:gap-2 sm:border-l sm:pl-5'
                >
                    <dt className='text-muted-foreground text-sm'>{label}</dt>
                    <dd className='font-heading text-lg font-semibold tabular-nums sm:text-2xl'>
                        {money(amount)}
                    </dd>
                    <dd className='text-muted-foreground hidden text-sm sm:block'>{note}</dd>
                </div>
            ))}
        </dl>
    );
}
