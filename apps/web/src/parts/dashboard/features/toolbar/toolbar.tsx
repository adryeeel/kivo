import { CalendarDaysIcon } from '@kivo/ui/icons/symbols';
import {
    Select,
    SelectItem,
    SelectValue,
    SelectGroup,
    SelectTrigger,
    SelectContent,
} from '@kivo/ui/primitive/select';

import type { Debt } from '../debts/helpers/debt';
import type { View } from '../../const/navigation';
import { formatMonth } from '../../helpers/finance';
import type { Income } from '../income/helpers/income';
import { AddDebt } from '../debts/components/add-debt';
import { AddGoal } from '../goals/components/add-goal';
import { navigationByHub } from '../../const/navigation';
import { AddIncome } from '../income/components/add-income';
import { AddExpense } from '../expenses/components/add-expense';
import type { Goal, Expense, DashboardData } from '../../helpers/finance';

interface Props {
    data: DashboardData;
    view: View;
    month: string;
    onMonthChange: (month: string) => void;
    onSaveExpense: (expense: Expense) => void;
    onSaveDebt: (debt: Debt) => void;
    onSaveGoal: (goal: Goal) => void;
    onSaveIncome: (income: Income) => void;
}

export function ViewHeader({
    data,
    view,
    month,
    onSaveDebt,
    onSaveGoal,
    onSaveIncome,
    onMonthChange,
    onSaveExpense,
}: Props) {
    const isPersonal = data.workspace.kind === 'personal';

    const changeMonth = (value: string | null) => {
        if (value) onMonthChange(value);
    };

    return (
        <div className='flex flex-wrap items-center justify-between gap-5'>
            <div className='flex flex-col gap-1.5'>
                <h1 className='font-heading text-2xl font-semibold tracking-tight'>
                    {view === 'overview'
                        ? isPersonal
                            ? 'Personal overview'
                            : 'Family overview'
                        : navigationByHub[isPersonal ? 'personal' : 'family'].find(
                              (item) => item.id === view,
                          )?.label}
                </h1>
                <p
                    className={
                        view === 'overview'
                            ? 'text-muted-foreground hidden text-sm leading-6 sm:block'
                            : 'text-muted-foreground text-sm leading-6'
                    }
                >
                    {view === 'overview'
                        ? isPersonal
                            ? 'Your own expenses, in your own space.'
                            : 'Your shared money, a little clearer.'
                        : view === 'expenses'
                          ? isPersonal
                              ? 'Private expenses, separate from the family.'
                              : 'Recurring bills and one-off family expenses.'
                          : view === 'income'
                            ? 'Private income. Shared home contributions.'
                            : view === 'debts'
                              ? 'Track your borrowing. Plan your payoff.'
                              : view === 'insights'
                                ? 'See what is shaping your spending.'
                                : view === 'goals'
                                  ? 'Good things happen a little at a time.'
                                  : view === 'balances'
                                    ? 'A clear picture of who owes whom.'
                                    : 'A plan for the everyday.'}
                </p>
            </div>
            <div className='flex max-w-full min-w-0 flex-wrap items-center gap-2 pointer-coarse:[&>button[aria-haspopup=dialog]]:min-h-11'>
                {view !== 'goals' && view !== 'balances' && view !== 'debts' && (
                    <Select
                        value={month}
                        onValueChange={changeMonth}
                        items={data.months.map((item) => ({
                            value: item.value,
                            label: formatMonth(item.value, data.workspace.locale),
                        }))}
                    >
                        <SelectTrigger size='sm' aria-label='Select month' className='max-w-full'>
                            <CalendarDaysIcon aria-hidden='true' />
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                {data.months.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {formatMonth(item.value, data.workspace.locale)}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                )}
                {isPersonal && view === 'income' && (
                    <AddIncome
                        month={month}
                        months={data.months.map((item) => item.value)}
                        asOf={data.asOf}
                        onSave={onSaveIncome}
                    />
                )}
                {isPersonal && view === 'debts' && (
                    <AddDebt onSave={onSaveDebt} disabled={data.debts.length >= 50} />
                )}
                {!isPersonal && view === 'goals' && (
                    <AddGoal currency={data.workspace.currency} onSave={onSaveGoal} />
                )}
                {(view === 'overview' || view === 'expenses') && month <= data.asOf.slice(0, 7) && (
                    <AddExpense data={data} month={month} onSave={onSaveExpense} />
                )}
            </div>
        </div>
    );
}
