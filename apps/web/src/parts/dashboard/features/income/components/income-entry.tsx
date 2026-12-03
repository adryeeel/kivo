import { Button } from '@kivo/ui/primitive/button';
import { PencilIcon, BanknoteIcon } from '@kivo/ui/icons/symbols';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@kivo/ui/primitive/collapsible';

import { formatMoney } from '@/parts/dashboard/helpers/finance';
import type { DashboardData } from '@/parts/dashboard/helpers/finance';

import type { Income } from '../helpers/income';
import { incomeAfterWithholding } from '../helpers/income';

interface Props {
    data: DashboardData;
    item: Income;
    onEdit: (income: Income) => void;
}

export function IncomeEntry({ data, item, onEdit }: Props) {
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const dateLabel = (date: string) =>
        new Intl.DateTimeFormat(data.workspace.locale, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
        }).format(new Date(`${date}T12:00:00Z`));
    const editIncome = () => onEdit(item);

    return (
        <li className='flex flex-col gap-4 py-4 first:pt-0 last:pb-0'>
            <div className='flex min-w-0 flex-wrap items-start gap-2 sm:gap-3'>
                <BanknoteIcon
                    className='text-muted-foreground mt-0.5 size-4 shrink-0'
                    aria-hidden='true'
                />
                <div className='flex min-w-[6rem] flex-1 flex-col gap-1'>
                    <h3 className='text-sm font-medium'>{item.description}</h3>
                    <p className='text-muted-foreground text-sm'>
                        {item.kind === 'salary' ? 'Salary' : 'Self-employed'} ·{' '}
                        {dateLabel(item.date)}
                    </p>
                </div>
                <div className='flex shrink-0 flex-col items-end gap-1'>
                    <span className='font-medium tabular-nums'>
                        {money(incomeAfterWithholding(item))}
                    </span>
                    <span className='text-muted-foreground text-sm'>After SS/IRS</span>
                </div>
                <Button
                    size='icon-sm'
                    variant='ghost'
                    aria-label={`Update ${item.description}`}
                    onClick={editIncome}
                >
                    <PencilIcon aria-hidden='true' />
                </Button>
            </div>
            <Collapsible className='rounded-lg border px-3 text-sm'>
                <CollapsibleTrigger>Gross & deductions</CollapsibleTrigger>
                <CollapsibleContent render={<dl />} className='grid gap-2 border-t py-3'>
                    {(
                        [
                            ['Gross', item.grossMinor],
                            ['SS withheld', item.ssWithheldMinor],
                            ['IRS withheld', item.irsWithheldMinor],
                        ] as const
                    ).map(([label, amount]) => (
                        <div key={label} className='flex flex-wrap justify-between gap-2'>
                            <dt className='text-muted-foreground'>{label}</dt>
                            <dd className='tabular-nums'>{money(amount)}</dd>
                        </div>
                    ))}
                </CollapsibleContent>
            </Collapsible>
        </li>
    );
}
