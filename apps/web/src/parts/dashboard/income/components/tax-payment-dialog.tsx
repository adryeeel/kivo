import { useState } from 'react';
import type { DashboardData } from '@dashboard/finance';
import { parseAmount, formatMoney } from '@dashboard/finance';
import { AmountField } from '@dashboard/components/amount-field';
import type { TaxNotice, TaxPayment } from '@dashboard/income/helpers/income';
import {
    outstandingTax,
    recordTaxPayment,
    validBusinessDate,
} from '@dashboard/income/helpers/income';

import { Button } from '@kivo/ui/primitive/button';
import { DatePicker } from '@kivo/ui/primitive/date-picker';
import { Field, FieldLabel, FieldGroup, FieldError } from '@kivo/ui/primitive/field';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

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
    const handleOpenChange = (next: boolean) => {
        setError('');
        onOpenChange(next);
    };
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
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
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent finalFocus={finalFocus}>
                <DialogHeader>
                    <DialogTitle>Record tax payment</DialogTitle>
                    <DialogDescription>
                        {notice.description} · {formatMoney(remaining, data.workspace)} outstanding.
                        Record a payment you already made outside Kivo.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <FieldGroup className='gap-4'>
                        <AmountField
                            id='tax-payment-amount'
                            label='Amount paid'
                            currency={data.workspace.currency}
                            name='amount'
                            defaultValue={(remaining / 100).toFixed(2)}
                            required
                        />
                        <Field>
                            <FieldLabel htmlFor='tax-payment-date'>Payment date</FieldLabel>
                            <DatePicker
                                id='tax-payment-date'
                                name='date'
                                label='payment date'
                                defaultValue={data.asOf}
                                max={data.asOf}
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
