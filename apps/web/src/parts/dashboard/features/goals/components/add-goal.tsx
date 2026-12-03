import { useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';
import { Textarea } from '@kivo/ui/primitive/textarea';
import { Field, FieldError, FieldGroup, FieldLabel } from '@kivo/ui/primitive/field';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogTrigger,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { Goal } from '@/parts/dashboard/helpers/finance';
import { parseAmount } from '@/parts/dashboard/helpers/finance';
import { AmountField } from '@/parts/dashboard/components/amount-field';

interface Props {
    currency: string;
    personal?: boolean;
    onSave: (goal: Goal) => void;
}

export function AddGoal({ onSave, currency, personal = false }: Props) {
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<'name' | 'target' | null>(null);

    const changeOpen = (next: boolean) => {
        setOpen(next);
        setError(null);
    };
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!open) return;

        const fields = new FormData(event.currentTarget);
        const rawName = fields.get('name');
        const name = typeof rawName === 'string' ? rawName.trim() : '';
        const description = fields.get('description');
        const targetMinor = parseAmount(fields.get('target'));

        if (!name || targetMinor === null) {
            setError(!name ? 'name' : 'target');
            return;
        }

        onSave({
            name,
            targetMinor,
            savedMinor: 0,
            id: crypto.randomUUID(),
            description: typeof description === 'string' ? description.trim() : '',
        });
        changeOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger render={<Button />}>
                <PlusIcon data-icon='inline-start' aria-hidden='true' />
                Add goal
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add goal</DialogTitle>
                    <DialogDescription>
                        {personal
                            ? 'Set a savings target that stays in your Personal space.'
                            : 'Set a shared savings target for your family.'}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <FieldGroup className='gap-4'>
                        <Field data-invalid={error === 'name' || undefined}>
                            <FieldLabel htmlFor='goal-name'>Goal name</FieldLabel>
                            <Input
                                id='goal-name'
                                name='name'
                                maxLength={80}
                                required
                                aria-invalid={error === 'name' || undefined}
                            />
                            {error === 'name' && <FieldError>Enter a goal name.</FieldError>}
                        </Field>
                        <AmountField
                            id='goal-target'
                            label='Target amount'
                            currency={currency}
                            name='target'
                            placeholder='0.00'
                            required
                            aria-invalid={error === 'target' || undefined}
                        >
                            {error === 'target' && (
                                <FieldError>
                                    Enter an amount from 0.01 to 10,000,000 using a decimal point.
                                </FieldError>
                            )}
                        </AmountField>
                        <Field>
                            <FieldLabel htmlFor='goal-description'>
                                Description (optional)
                            </FieldLabel>
                            <Textarea id='goal-description' name='description' maxLength={200} />
                        </Field>
                        <DialogFooter>
                            <Button type='submit'>Create goal</Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
