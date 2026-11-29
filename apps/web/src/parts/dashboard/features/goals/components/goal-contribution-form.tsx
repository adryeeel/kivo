import { useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { DialogFooter } from '@kivo/ui/primitive/dialog';
import { Field, FieldLabel, FieldError, FieldGroup } from '@kivo/ui/primitive/field';

import type { Goal } from '../../../helpers/finance';
import { parseAmount } from '../../../helpers/finance';

interface Props {
    goal: Goal;
    open: boolean;
    onSaved: () => void;
    onContribute: (goalId: string, amountMinor: number) => void;
}

export function GoalContributionForm({ goal, open, onSaved, onContribute }: Props) {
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
                <Field data-invalid={error || undefined}>
                    <FieldLabel htmlFor={`goal-${goal.id}`}>Amount (EUR)</FieldLabel>
                    <Input
                        id={`goal-${goal.id}`}
                        name='amount'
                        inputMode='decimal'
                        placeholder='0.00'
                        required
                        aria-invalid={error || undefined}
                        onChange={clearError}
                    />
                    {error && (
                        <FieldError>
                            Enter an amount from 0.01 to 10,000,000 using a decimal point.
                        </FieldError>
                    )}
                </Field>
                <DialogFooter>
                    <Button size='sm' type='submit'>
                        Mark sample amount as saved
                    </Button>
                </DialogFooter>
            </FieldGroup>
        </form>
    );
}
