import { useState } from 'react';
import type { FormEventHandler } from 'react';

import { categories, equalShares, parseAmount } from '../../../helpers/finance';
import type { Expense, Category, DashboardData } from '../../../helpers/finance';

export function useAddExpense(data: DashboardData, onSave: (expense: Expense) => void) {
    const [open, setOpen] = useState(false);
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');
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
        const validDate =
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            !Number.isNaN(Date.parse(date)) &&
            new Date(`${date}T12:00:00Z`).toISOString().slice(0, 10) === date;

        if (
            !amountMinor ||
            !description ||
            description.length > 100 ||
            !validDate ||
            date > data.asOf ||
            !data.months.some((item) => date.startsWith(`${item.value}-`)) ||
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
            shares,
            payerId,
            description,
            amountMinor,
            id: crypto.randomUUID(),
            category: category as Category,
        });
        setOpen(false);
        setAmount('');
        setError('');
    };
    const changeOpen = (next: boolean) => {
        setOpen(next);
        if (!next) {
            setAmount('');
            setError('');
        }
    };
    const changeAmount = (value: string) => {
        setAmount(value);
        setError('');
    };
    return { open, error, amount, shares, submit, changeOpen, changeAmount };
}
