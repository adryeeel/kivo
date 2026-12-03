import { useState } from 'react';
import { parseAmount } from '@dashboard/finance';
import type { DashboardData } from '@dashboard/finance';
import { AmountField } from '@dashboard/components/amount-field';
import type { TaxNotice } from '@dashboard/income/helpers/income';
import { validBusinessDate } from '@dashboard/income/helpers/income';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { DatePicker } from '@kivo/ui/primitive/date-picker';
import {
    Field,
    FieldLabel,
    FieldGroup,
    FieldError,
    FieldDescription,
} from '@kivo/ui/primitive/field';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

export function AddTaxNotice({
    data,
    onSave,
}: {
    data: DashboardData;
    onSave: (notice: TaxNotice) => void;
}) {
    const [open, setOpen] = useState(false);
    const [error, setError] = useState('');
    const handleOpenChange = (next: boolean) => {
        setError('');
        setOpen(next);
    };
    const openNotice = () => setOpen(true);
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!open) return;
        const fields = new FormData(event.currentTarget);
        const kind = fields.get('kind');
        const description = fields.get('description');
        const dueDate = fields.get('due');
        const amountMinor = parseAmount(fields.get('amount'));
        const source = fields.get('income');
        if (
            (kind !== 'ss' && kind !== 'irs') ||
            typeof description !== 'string' ||
            !description.trim() ||
            description.trim().length > 80 ||
            !validBusinessDate(dueDate) ||
            amountMinor === null ||
            typeof source !== 'string' ||
            (source !== 'none' && !data.income.some((income) => income.id === source))
        ) {
            setError('Check the notice, due date, amount, and related income.');
            return;
        }
        onSave({
            kind,
            dueDate,
            amountMinor,
            payments: [],
            id: crypto.randomUUID(),
            description: description.trim(),
            incomeId: source === 'none' ? null : source,
        });
        setError('');
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <Button size='sm' variant='outline' aria-haspopup='dialog' onClick={openNotice}>
                Add tax notice
            </Button>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add a tax notice</DialogTitle>
                    <DialogDescription>
                        Use the amount still due on your SS or IRS notice, after any credits. Income
                        withholding is recorded separately.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <FieldGroup className='gap-4'>
                        <Field>
                            <FieldLabel htmlFor='notice-kind'>Tax</FieldLabel>
                            <SelectMenu
                                name='kind'
                                defaultValue='ss'
                                items={[
                                    { value: 'ss', label: 'SS · Segurança Social' },
                                    { value: 'irs', label: 'IRS · Income tax' },
                                ]}
                                trigger={{
                                    size: 'sm',
                                    id: 'notice-kind',
                                    className:
                                        'w-full *:data-[slot=select-value]:whitespace-normal',
                                }}
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='notice-description'>Notice description</FieldLabel>
                            <Input
                                id='notice-description'
                                name='description'
                                maxLength={80}
                                placeholder='e.g. SS contribution for October'
                                required
                            />
                        </Field>
                        <AmountField
                            id='notice-amount'
                            label='Amount still due on notice'
                            currency={data.workspace.currency}
                            name='amount'
                            placeholder='0.00'
                            required
                        />
                        <Field>
                            <FieldLabel htmlFor='notice-due'>Due date</FieldLabel>
                            <DatePicker
                                id='notice-due'
                                name='due'
                                label='due date'
                                initialMonth={data.asOf}
                            />
                            <FieldDescription>
                                Copy the date from the notice; no statutory deadline is assumed.
                            </FieldDescription>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='notice-income'>Related income</FieldLabel>
                            <SelectMenu
                                name='income'
                                defaultValue='none'
                                items={[
                                    { value: 'none', label: 'General or annual assessment' },
                                    ...data.income.map((income) => ({
                                        value: income.id,
                                        label: income.description,
                                    })),
                                ]}
                                trigger={{
                                    size: 'sm',
                                    id: 'notice-income',
                                    className:
                                        'w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal',
                                }}
                            />
                        </Field>
                        {error && <FieldError>{error}</FieldError>}
                        <DialogFooter>
                            <Button size='sm' type='submit'>
                                Save sample notice
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
