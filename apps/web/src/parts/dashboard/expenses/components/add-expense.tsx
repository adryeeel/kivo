import type { Expense, DashboardData } from '@dashboard/finance';
import { useAddExpense } from '@dashboard/expenses/hooks/use-add-expense';

import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';
import { FieldGroup, FieldError } from '@kivo/ui/primitive/field';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogTrigger,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { ExpenseSplit } from './expense-split';
import { ExpenseFields } from './expense-fields';

interface Props {
    data: DashboardData;
    month: string;
    onSave: (expense: Expense) => void;
}

export function AddExpense({ data, month, onSave }: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const {
        open,
        error,
        amount,
        shares,
        submit,
        changeOpen,
        splitLater,
        changeAmount,
        setSplitLater,
    } = useAddExpense(data, onSave);

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger render={<Button size='sm' />}>
                <PlusIcon aria-hidden='true' data-icon='inline-start' />
                Add expense
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {isPersonal ? 'Add a personal expense' : 'Add a shared expense'}
                    </DialogTitle>
                    <DialogDescription>
                        {isPersonal
                            ? 'Save an expense to your personal space. Sample changes reset on reload.'
                            : 'Record a one-off expense. You can split it now or decide later.'}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit}>
                    <FieldGroup className='gap-5'>
                        <ExpenseFields
                            data={data}
                            month={month}
                            amount={amount}
                            error={error}
                            onAmountChange={changeAmount}
                        />
                        {!isPersonal && (
                            <label className='flex min-h-11 items-center gap-2 text-sm'>
                                <input
                                    type='checkbox'
                                    checked={splitLater}
                                    onChange={(event) => setSplitLater(event.target.checked)}
                                    className='accent-primary size-4'
                                />
                                Decide the split later
                            </label>
                        )}
                        {!splitLater && <ExpenseSplit data={data} shares={shares} />}
                        {error && <FieldError>{error}</FieldError>}
                        <DialogFooter>
                            <Button size='sm' type='submit' className='ml-auto'>
                                Add sample expense
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
