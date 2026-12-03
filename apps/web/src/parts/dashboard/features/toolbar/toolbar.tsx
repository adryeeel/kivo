import { SelectMenu } from '@kivo/ui/primitive/select';
import { CalendarDaysIcon } from '@kivo/ui/icons/symbols';

import type { View } from '@/parts/dashboard/const/navigation';
import { formatMonth } from '@/parts/dashboard/helpers/finance';
import { navigation } from '@/parts/dashboard/const/navigation';
import type { Income } from '@/parts/dashboard/features/income/helpers/income';
import { AddGoal } from '@/parts/dashboard/features/goals/components/add-goal';
import { AddIncome } from '@/parts/dashboard/features/income/components/add-income';
import type { Goal, Expense, DashboardData } from '@/parts/dashboard/helpers/finance';
import { AddExpense } from '@/parts/dashboard/features/expenses/components/add-expense';

interface Props {
    data: DashboardData;
    view: View;
    month: string;
    onMonthChange: (month: string) => void;
    onSaveExpense: (expense: Expense) => void;
    onSaveGoal: (goal: Goal) => void;
    onSaveIncome: (income: Income) => void;
}

export function ViewHeader({
    data,
    view,
    month,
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
                        : navigation[view].label}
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
                              ? 'Your monthly plan and private expenses.'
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
                                    : 'Set personal savings goals and track what you’ve put aside.'}
                </p>
            </div>
            <div className='flex max-w-full min-w-0 flex-wrap items-center gap-2'>
                {view !== 'goals' &&
                    view !== 'savings' &&
                    view !== 'balances' &&
                    view !== 'debts' && (
                        <SelectMenu
                            value={month}
                            onValueChange={changeMonth}
                            items={data.months.map((item) => ({
                                value: item.value,
                                label: formatMonth(item.value, data.workspace.locale),
                            }))}
                            trigger={{
                                className: 'max-w-full',
                                'aria-label': 'Select month',
                            }}
                            icon={<CalendarDaysIcon aria-hidden='true' />}
                        />
                    )}
                {isPersonal && view === 'income' && (
                    <AddIncome
                        month={month}
                        months={data.months.map((item) => item.value)}
                        asOf={data.asOf}
                        currency={data.workspace.currency}
                        onSave={onSaveIncome}
                    />
                )}
                {(view === 'goals' || view === 'savings') && (
                    <AddGoal
                        personal={isPersonal}
                        currency={data.workspace.currency}
                        onSave={onSaveGoal}
                    />
                )}
                {(view === 'overview' || view === 'expenses') && month <= data.asOf.slice(0, 7) && (
                    <AddExpense data={data} month={month} onSave={onSaveExpense} />
                )}
            </div>
        </div>
    );
}
