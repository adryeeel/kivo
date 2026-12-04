import { useState } from 'react';
import type { FormEventHandler } from 'react';
import { parseAmount } from '@dashboard/utils/money';
import { equalShares, isExpenseDate } from '@dashboard/expenses/rules';
import { categories, type Expense, type Category, type DashboardData } from '@dashboard/model';

export function useAddExpense(data: DashboardData, onSave: (expense: Expense) => void) {
    const [open, setOpen] = useState(false);
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');
    const [splitLater, setSplitLater] = useState(false);
    const amountMinor = parseAmount(amount);
    const shares = amountMinor
        ? equalShares(
              amountMinor,
              data.members.map((member) => member.id),
          )
        : [];

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        if (!open) return;
        const fields = new FormData(event.currentTarget);
        const descriptionInput = fields.get('description');
        const date = fields.get('date');
        const payerId = fields.get('payer');
        const category = fields.get('category');

        if (
            typeof descriptionInput !== 'string' ||
            typeof date !== 'string' ||
            typeof payerId !== 'string' ||
            typeof category !== 'string'
        ) {
            setError('Complete every expense field.');
            return;
        }

        const description = descriptionInput.trim();
        if (
            !amountMinor ||
            !description ||
            description.length > 100 ||
            !isExpenseDate(date, data) ||
            !data.members.some((member) => member.id === payerId) ||
            !categories.includes(category as Category)
        ) {
            setError(
                'Check the description, amount and family member. Choose an available sample month and use an amount such as 24.50.',
            );
            return;
        }

        onSave({
            date,
            shares: splitLater ? [] : shares,
            ...(splitLater && { splitPending: true }),
            payerId,
            description,
            amountMinor,
            id: crypto.randomUUID(),
            category: category as Category,
        });
        setOpen(false);
        setAmount('');
        setError('');
        setSplitLater(false);
    };
    const changeOpen = (next: boolean) => {
        setOpen(next);
        if (!next) {
            setAmount('');
            setError('');
            setSplitLater(false);
        }
    };
    const changeAmount = (value: string) => {
        setAmount(value);
        setError('');
    };
    return {
        open,
        error,
        amount,
        shares,
        submit,
        changeOpen,
        splitLater,
        changeAmount,
        setSplitLater,
    };
}
