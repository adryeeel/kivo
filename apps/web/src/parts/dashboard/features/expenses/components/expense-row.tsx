import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';
import { TableRow, TableCell } from '@kivo/ui/primitive/table';

import { formatMoney } from '../../../helpers/finance';
import type { Expense, DashboardData } from '../../../helpers/finance';

import { ExpensePeople } from './expense-people';
import { ExpenseCategoryIcon, ExpenseCategoryBadge } from './expense-category';

interface Props {
    data: DashboardData;
    expense: Expense;
    onSelect: (expense: Expense) => void;
}

export function ExpenseRow({ data, expense, onSelect }: Props) {
    const dateFormat = new Intl.DateTimeFormat(data.workspace.locale, {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    });
    const selectExpense = () => onSelect(expense);
    return (
        <TableRow className='even:bg-muted/35'>
            <TableCell className='px-2.5 py-2.5 whitespace-normal @min-[32rem]:px-4 @min-[36rem]:py-3'>
                <div className='flex min-w-0 items-center gap-3'>
                    <ExpenseCategoryIcon category={expense.category} />
                    <div className='flex min-w-0 flex-col gap-1'>
                        <p className='line-clamp-2 font-medium wrap-anywhere @min-[36rem]:line-clamp-none'>
                            {expense.description}
                        </p>
                        <time
                            dateTime={expense.date}
                            className='text-muted-foreground text-xs @min-[36rem]:text-sm'
                        >
                            {dateFormat.format(new Date(`${expense.date}T12:00:00Z`))}
                        </time>
                    </div>
                </div>
            </TableCell>
            <TableCell className='px-1 @min-[36rem]:px-4'>
                <ExpenseCategoryBadge category={expense.category} />
            </TableCell>
            <TableCell className='hidden px-4 @min-[36rem]:table-cell'>
                <ExpensePeople expense={expense} members={data.members} />
            </TableCell>
            <TableCell className='px-1 text-center font-medium wrap-anywhere whitespace-normal tabular-nums @min-[36rem]:px-4'>
                {formatMoney(expense.amountMinor, data.workspace)}
            </TableCell>
            <TableCell className='px-1 text-center'>
                <Button
                    size='icon-sm'
                    variant='ghost'
                    aria-label={`View ${expense.description}`}
                    aria-haspopup='dialog'
                    onClick={selectExpense}
                    className='hover:border-foreground/40 enabled:hover:bg-foreground/15 [@media(pointer:coarse)]:size-11'
                >
                    <PlusIcon aria-hidden='true' />
                </Button>
            </TableCell>
        </TableRow>
    );
}
