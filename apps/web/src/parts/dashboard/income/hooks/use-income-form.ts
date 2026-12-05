import { useState } from 'react';
import type { FormEvent } from 'react';

import type { Income } from '../helpers/income';
import { readIncomeSubmission } from '../helpers/submission';

export interface IncomeFormOptions {
    income?: Income;
    open: boolean;
    asOf: string;
    months: string[];
    onOpenChange: (open: boolean) => void;
    onSave: (income: Income) => void;
}

export function useIncomeForm({
    open,
    asOf,
    income,
    months,
    onSave,
    onOpenChange,
}: IncomeFormOptions) {
    // Draft state ends with the popup, so canceling cannot affect the next edit.
    const [kind, setKind] = useState<Income['kind']>(income?.kind ?? 'salary');
    const [error, setError] = useState('');

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!open) return;

        const result = readIncomeSubmission(new FormData(event.currentTarget), kind, asOf, months);
        if (!result.income) {
            setError(result.error);
            return;
        }

        setError('');
        onSave({ ...result.income, id: income?.id ?? crypto.randomUUID() });
        onOpenChange(false);
    };
    const handleKindChange = (value: string | null) => {
        if (value === 'salary' || value === 'self-employed') setKind(value);
    };

    return { kind, error, handleSubmit, handleKindChange };
}
