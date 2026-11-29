import { formatMoney } from '../../../helpers/finance';
import { categoryIcons } from '../../../const/navigation';
import type { Expense, DashboardData } from '../../../helpers/finance';

interface Props {
    data: DashboardData;
    expense: Expense;
    onSelect: (expense: Expense) => void;
}

export function ExpenseRow({ data, expense, onSelect }: Props) {
    const Icon = categoryIcons[expense.category];
    const payer = data.members.find((member) => member.id === expense.payerId);
    const dateFormat = new Intl.DateTimeFormat(data.workspace.locale, {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    });
    const selectExpense = () => onSelect(expense);

    return (
        <li>
            <button
                type='button'
                onClick={selectExpense}
                className='hover:bg-muted/60 focus-visible:outline-ring -mx-2 grid w-[calc(100%+1rem)] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md px-2 py-3 text-left outline-offset-2 @min-[28rem]:grid-cols-[auto_minmax(0,1fr)_6rem_5rem]'
            >
                <span className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg'>
                    <Icon className='size-4' aria-hidden='true' />
                </span>
                <span className='flex min-w-0 flex-col gap-1'>
                    <span className='truncate font-medium'>{expense.description}</span>
                    <span className='text-muted-foreground text-sm'>
                        {payer?.id === data.currentMemberId ? 'You' : payer?.name} paid{' '}
                        <span aria-hidden='true'>·</span>{' '}
                        {dateFormat.format(new Date(`${expense.date}T12:00:00Z`))}
                    </span>
                </span>
                <span className='text-muted-foreground hidden text-sm @min-[28rem]:block'>
                    {expense.category}
                </span>
                <span className='flex items-center justify-end gap-2'>
                    <span className='font-medium tabular-nums'>
                        {formatMoney(expense.amountMinor, data.workspace)}
                    </span>
                </span>
            </button>
        </li>
    );
}
