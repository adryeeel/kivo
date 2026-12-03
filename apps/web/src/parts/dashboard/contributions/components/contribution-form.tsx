import { useId, useState } from 'react';
import { formatMonth } from '@dashboard/finance';
import type { DashboardData } from '@dashboard/finance';
import { AmountField } from '@dashboard/components/amount-field';
import { parseNonnegativeAmount } from '@dashboard/income/helpers/income';

import { Button } from '@kivo/ui/primitive/button';
import { FieldGroup, FieldError } from '@kivo/ui/primitive/field';

interface Props {
    workspace: DashboardData['workspace'];
    month: string;
    yours: number | undefined;
    onCancel: () => void;
    onChange: (amountMinor: number) => void;
}

export function ContributionForm({ month, yours, onCancel, onChange, workspace }: Props) {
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
                    Only your agreed amount for {formatMonth(month, workspace.locale)} is shared.
                    Your income and tax details stay private.
                </p>
                <AmountField
                    id={inputId}
                    label='Your agreed contribution'
                    currency={workspace.currency}
                    name='amount'
                    aria-invalid={!!error || undefined}
                    aria-describedby={error ? `${inputId}-error` : undefined}
                    defaultValue={((yours ?? 0) / 100).toFixed(2)}
                    required
                >
                    {error && <FieldError id={`${inputId}-error`}>{error}</FieldError>}
                </AmountField>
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
