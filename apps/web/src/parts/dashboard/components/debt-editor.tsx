import { useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';
import {
    Field,
    FieldLabel,
    FieldError,
    FieldGroup,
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

import type { Debt } from '../helpers/debt';
import { parseAmount } from '../helpers/finance';
import { parseInterestRate } from '../helpers/debt';

interface Props {
    debt?: Debt;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (debt: Debt) => void;
}

export function AddDebt({ onSave, disabled }: Pick<Props, 'onSave'> & { disabled: boolean }) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                size='sm'
                disabled={disabled}
                aria-haspopup='dialog'
                onClick={() => setOpen(true)}
            >
                <PlusIcon data-icon='inline-start' aria-hidden='true' />
                Add debt
            </Button>
            <DebtEditor open={open} onOpenChange={setOpen} onSave={onSave} />
        </>
    );
}

export function DebtEditor({ debt, open, onSave, onOpenChange }: Props) {
    const [error, setError] = useState('');

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setError('');
                onOpenChange(next);
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{debt ? 'Update debt' : 'Add a debt'}</DialogTitle>
                    <DialogDescription>
                        Use your latest statement. This updates your sample tracker, without
                        recording a payment or moving money.
                    </DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!open) return;
                        const fields = new FormData(event.currentTarget);
                        const name = fields.get('name');
                        const kind = fields.get('kind');
                        const rawBalance = fields.get('balance');
                        const balanceMinor =
                            rawBalance === '0' || rawBalance === '0.0' || rawBalance === '0.00'
                                ? 0
                                : parseAmount(rawBalance);
                        const minimumPaymentMinor = parseAmount(fields.get('minimum'));
                        const annualRateBps = parseInterestRate(fields.get('rate'));

                        if (
                            typeof name !== 'string' ||
                            !name.trim() ||
                            name.trim().length > 80 ||
                            (kind !== 'credit-card' && kind !== 'loan' && kind !== 'instalment') ||
                            balanceMinor === null ||
                            minimumPaymentMinor === null ||
                            annualRateBps === null
                        ) {
                            setError(
                                'Check the name, balance, minimum payment, and rate. Use a decimal point; the annual rate must be between 0 and 100%.',
                            );
                            return;
                        }

                        setError('');
                        onSave({
                            kind,
                            balanceMinor,
                            annualRateBps,
                            name: name.trim(),
                            minimumPaymentMinor,
                            id: debt?.id ?? crypto.randomUUID(),
                        });
                        onOpenChange(false);
                    }}
                >
                    <FieldGroup className='gap-4'>
                        <Field>
                            <FieldLabel htmlFor='debt-name'>Debt name</FieldLabel>
                            <Input
                                id='debt-name'
                                name='name'
                                maxLength={80}
                                defaultValue={debt?.name}
                                placeholder='e.g. Everyday credit card'
                                required
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='debt-kind'>Debt type</FieldLabel>
                            <Select
                                name='kind'
                                defaultValue={debt?.kind ?? 'credit-card'}
                                items={[
                                    { value: 'credit-card', label: 'Credit card' },
                                    { value: 'loan', label: 'Personal loan' },
                                    { value: 'instalment', label: 'Instalment plan' },
                                ]}
                            >
                                <SelectTrigger
                                    id='debt-kind'
                                    size='sm'
                                    className='w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal'
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value='credit-card'>Credit card</SelectItem>
                                        <SelectItem value='loan'>Personal loan</SelectItem>
                                        <SelectItem value='instalment'>Instalment plan</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='debt-balance'>
                                Outstanding balance (EUR)
                            </FieldLabel>
                            <Input
                                id='debt-balance'
                                name='balance'
                                inputMode='decimal'
                                defaultValue={debt ? (debt.balanceMinor / 100).toFixed(2) : ''}
                                placeholder='0.00'
                                required
                            />
                            <FieldDescription>
                                Enter 0 when the debt is fully repaid.
                            </FieldDescription>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='debt-rate'>Fixed annual interest (%)</FieldLabel>
                            <Input
                                id='debt-rate'
                                name='rate'
                                inputMode='decimal'
                                defaultValue={debt ? (debt.annualRateBps / 100).toFixed(2) : ''}
                                placeholder='e.g. 19.90'
                                required
                            />
                            <FieldDescription>
                                Use the nominal rate (TAN), excluding fees. Do not enter TAEG or a
                                cost-inclusive APR.
                            </FieldDescription>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='debt-minimum'>
                                Minimum monthly payment (EUR)
                            </FieldLabel>
                            <Input
                                id='debt-minimum'
                                name='minimum'
                                inputMode='decimal'
                                defaultValue={
                                    debt ? (debt.minimumPaymentMinor / 100).toFixed(2) : ''
                                }
                                placeholder='e.g. 75.00'
                                required
                            />
                            <FieldDescription>
                                Your current contractual payment. The preview keeps this amount
                                fixed.
                            </FieldDescription>
                        </Field>
                        {error && <FieldError>{error}</FieldError>}
                        <DialogFooter>
                            <Button size='sm' type='submit'>
                                Save sample debt
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
