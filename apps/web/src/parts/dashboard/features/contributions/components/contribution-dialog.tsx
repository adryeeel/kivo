import { useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { Field, FieldLabel, FieldGroup, FieldError } from '@kivo/ui/primitive/field';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { formatMonth } from '../../../helpers/finance';
import type { DashboardData } from '../../../helpers/finance';
import { parseNonnegativeAmount } from '../../income/helpers/income';

interface Props {
    data: DashboardData;
    month: string;
    yours: number | undefined;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onChange: (amountMinor: number) => void;
}

export function ContributionDialog({ data, open, month, yours, onChange, onOpenChange }: Props) {
    const [error, setError] = useState('');
    const handleOpenChange = (next: boolean) => {
        setError('');
        onOpenChange(next);
    };
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!open) return;
        const amount = parseNonnegativeAmount(new FormData(event.currentTarget).get('amount'));
        if (amount === null) {
            setError('Enter an amount using a decimal point, including 0 if agreed.');
            return;
        }
        onChange(amount);
        setError('');
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Your household contribution</DialogTitle>
                    <DialogDescription>
                        Share only the amount you agreed to contribute for{' '}
                        {formatMonth(month, data.workspace.locale)}. Salary, clients, rates, and tax
                        details are not shared.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <FieldGroup className='gap-4'>
                        <Field>
                            <FieldLabel htmlFor='household-contribution'>
                                Your agreed contribution (EUR)
                            </FieldLabel>
                            <Input
                                id='household-contribution'
                                name='amount'
                                inputMode='decimal'
                                defaultValue={((yours ?? 0) / 100).toFixed(2)}
                                required
                            />
                        </Field>
                        {error && <FieldError>{error}</FieldError>}
                        <DialogFooter>
                            <Button size='sm' type='submit'>
                                Share sample contribution
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
