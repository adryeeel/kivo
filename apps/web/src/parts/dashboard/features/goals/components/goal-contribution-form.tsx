import { useState } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import { DialogFooter } from '@kivo/ui/primitive/dialog';
import { FieldError, FieldGroup } from '@kivo/ui/primitive/field';

import type { Goal } from '../../../helpers/finance';
import { parseAmount } from '../../../helpers/finance';
import { AmountField } from '../../../components/amount-field';

interface Props {
    goal: Goal;
    open: boolean;
    currency: string;
    onSaved: () => void;
    onContribute: (goalId: string, amountMinor: number) => void;
}

export function GoalContributionForm({ goal, open, onSaved, currency, onContribute }: Props) {
    const [error, setError] = useState(false);
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!open) return;
        const amount = parseAmount(new FormData(event.currentTarget).get('amount'));

        if (amount === null) {
            setError(true);
            return;
        }
        onContribute(goal.id, amount);
        onSaved();
        setError(false);
    };
    const clearError = () => setError(false);

    return (
        <form onSubmit={handleSubmit}>
            <FieldGroup className='gap-5'>
                <AmountField
                    id={`goal-${goal.id}`}
                    label='Amount'
                    currency={currency}
                    name='amount'
                    placeholder='0.00'
                    required
                    aria-invalid={error || undefined}
                    onChange={clearError}
                >
                    {error && (
                        <FieldError>
                            Enter an amount from 0.01 to 10,000,000 using a decimal point.
                        </FieldError>
                    )}
                </AmountField>
                <DialogFooter>
                    <Button size='sm' type='submit'>
                        Mark sample amount as saved
                    </Button>
                </DialogFooter>
            </FieldGroup>
        </form>
    );
}
