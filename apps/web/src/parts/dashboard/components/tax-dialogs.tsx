import { useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import {
    Field,
    FieldLabel,
    FieldGroup,
    FieldError,
    FieldDescription,
} from '@kivo/ui/primitive/field';
import {
    Select,
    SelectItem,
    SelectValue,
    SelectGroup,
    SelectTrigger,
    SelectContent,
} from '@kivo/ui/primitive/select';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { DashboardData } from '../helpers/finance';
import { parseAmount, formatMoney } from '../helpers/finance';
import type { TaxNotice, TaxPayment } from '../helpers/income';
import { outstandingTax, recordTaxPayment, validBusinessDate } from '../helpers/income';

export function AddTaxNotice({
    data,
    onSave,
}: {
    data: DashboardData;
    onSave: (notice: TaxNotice) => void;
}) {
    const [open, setOpen] = useState(false);
    const [error, setError] = useState('');

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setError('');
                setOpen(next);
            }}
        >
            <Button
                size='sm'
                variant='outline'
                aria-haspopup='dialog'
                onClick={() => setOpen(true)}
            >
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
                <form
                    onSubmit={(event) => {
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
                            (source !== 'none' &&
                                !data.income.some((income) => income.id === source))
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
                    }}
                >
                    <FieldGroup className='gap-4'>
                        <Field>
                            <FieldLabel htmlFor='notice-kind'>Tax</FieldLabel>
                            <Select
                                name='kind'
                                defaultValue='ss'
                                items={[
                                    { value: 'ss', label: 'SS · Segurança Social' },
                                    { value: 'irs', label: 'IRS · Income tax' },
                                ]}
                            >
                                <SelectTrigger
                                    id='notice-kind'
                                    size='sm'
                                    className='w-full *:data-[slot=select-value]:whitespace-normal'
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value='ss'>SS · Segurança Social</SelectItem>
                                        <SelectItem value='irs'>IRS · Income tax</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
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
                        <Field>
                            <FieldLabel htmlFor='notice-amount'>
                                Amount still due on notice (EUR)
                            </FieldLabel>
                            <Input
                                id='notice-amount'
                                name='amount'
                                inputMode='decimal'
                                placeholder='0.00'
                                required
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='notice-due'>Due date</FieldLabel>
                            <Input id='notice-due' type='date' name='due' required />
                            <FieldDescription>
                                Copy the date from the notice; no statutory deadline is assumed.
                            </FieldDescription>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='notice-income'>Related income</FieldLabel>
                            <Select
                                name='income'
                                defaultValue='none'
                                items={[
                                    { value: 'none', label: 'General or annual assessment' },
                                    ...data.income.map((income) => ({
                                        value: income.id,
                                        label: income.description,
                                    })),
                                ]}
                            >
                                <SelectTrigger
                                    id='notice-income'
                                    size='sm'
                                    className='w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal'
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value='none'>
                                            General or annual assessment
                                        </SelectItem>
                                        {data.income.map((income) => (
                                            <SelectItem key={income.id} value={income.id}>
                                                {income.description}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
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

export function TaxPaymentDialog({
    data,
    open,
    notice,
    onSave,
    finalFocus,
    onOpenChange,
}: {
    notice: TaxNotice;
    data: DashboardData;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (noticeId: string, payment: TaxPayment) => void;
    finalFocus: () => HTMLElement | null;
}) {
    const [error, setError] = useState('');
    const remaining = outstandingTax(notice);

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setError('');
                onOpenChange(next);
            }}
        >
            <DialogContent finalFocus={finalFocus}>
                <DialogHeader>
                    <DialogTitle>Record tax payment</DialogTitle>
                    <DialogDescription>
                        {notice.description} · {formatMoney(remaining, data.workspace)} outstanding.
                        Record a payment you already made outside Kivo.
                    </DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!open) return;
                        const fields = new FormData(event.currentTarget);
                        const amountMinor = parseAmount(fields.get('amount'));
                        const date = fields.get('date');
                        if (amountMinor === null || !validBusinessDate(date)) {
                            setError('Enter a positive amount and a valid payment date.');
                            return;
                        }
                        const payment = { date, amountMinor, id: crypto.randomUUID() };
                        try {
                            recordTaxPayment(notice, payment, data.asOf);
                        } catch {
                            setError(
                                'The payment must fit the outstanding balance and be dated on or before the sample date.',
                            );
                            return;
                        }
                        onSave(notice.id, payment);
                        setError('');
                        onOpenChange(false);
                    }}
                >
                    <FieldGroup className='gap-4'>
                        <Field>
                            <FieldLabel htmlFor='tax-payment-amount'>Amount paid (EUR)</FieldLabel>
                            <Input
                                id='tax-payment-amount'
                                name='amount'
                                inputMode='decimal'
                                defaultValue={(remaining / 100).toFixed(2)}
                                required
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='tax-payment-date'>Payment date</FieldLabel>
                            <Input
                                id='tax-payment-date'
                                name='date'
                                type='date'
                                defaultValue={data.asOf}
                                max={data.asOf}
                                required
                            />
                        </Field>
                        {error && <FieldError>{error}</FieldError>}
                        <DialogFooter>
                            <Button size='sm' type='submit'>
                                Record sample payment
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
