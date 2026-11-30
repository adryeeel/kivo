import { useId, useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { Field, FieldLabel, FieldGroup, FieldError } from '@kivo/ui/primitive/field';

import { formatMonth } from '../../../helpers/finance';
import type { DashboardData } from '../../../helpers/finance';
import { parseNonnegativeAmount } from '../../income/helpers/income';

interface Props {
    data: DashboardData;
    month: string;
    yours: number | undefined;
    onCancel: () => void;
    onChange: (amountMinor: number) => void;
}

export function ContributionForm({ data, month, yours, onCancel, onChange }: Props) {
    const [error, setError] = useState('');
    const inputId = useId();
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const amount = parseNonnegativeAmount(new FormData(event.currentTarget).get('amount'));
        if (amount === null) {
            setError('Enter an amount using a decimal point, including 0 if agreed.');
            return;
        }
        onChange(amount);
    };

    return (
        <form
            aria-label='Your household contribution'
            onSubmit={handleSubmit}
            className='mt-3 border-t pt-3'
        >
            <FieldGroup className='gap-3'>
                <p className='text-muted-foreground text-sm'>
                    Only your agreed amount for {formatMonth(month, data.workspace.locale)} is
                    shared. Your income and tax details stay private.
                </p>
                <Field data-invalid={!!error || undefined}>
                    <FieldLabel htmlFor={inputId}>Your agreed contribution (EUR)</FieldLabel>
                    <Input
                        id={inputId}
                        name='amount'
                        inputMode='decimal'
                        aria-invalid={!!error || undefined}
                        aria-describedby={error ? `${inputId}-error` : undefined}
                        defaultValue={((yours ?? 0) / 100).toFixed(2)}
                        required
                    />
                    {error && <FieldError id={`${inputId}-error`}>{error}</FieldError>}
                </Field>
                <div className='flex flex-wrap justify-end gap-2'>
                    <Button
                        size='sm'
                        variant='ghost'
                        className='pointer-coarse:min-h-11'
                        onClick={onCancel}
                    >
                        Cancel
                    </Button>
                    <Button size='sm' type='submit' className='pointer-coarse:min-h-11'>
                        Share sample contribution
                    </Button>
                </div>
            </FieldGroup>
        </form>
    );
}
