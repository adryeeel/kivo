import { useState } from 'react';
import { parseAmount } from '@dashboard/finance';
import type { Income } from '@dashboard/income/helpers/income';
import { AmountField } from '@dashboard/components/amount-field';
import {
    validBusinessDate,
    parseNonnegativeAmount,
    incomeAfterWithholding,
} from '@dashboard/income/helpers/income';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { DialogFooter } from '@kivo/ui/primitive/dialog';
import { DatePicker } from '@kivo/ui/primitive/date-picker';
import {
    Field,
    FieldLabel,
    FieldGroup,
    FieldError,
    FieldDescription,
} from '@kivo/ui/primitive/field';

interface Props {
    income?: Income;
    open: boolean;
    month: string;
    asOf: string;
    currency: string;
    months: string[];
    onOpenChange: (open: boolean) => void;
    onSave: (income: Income) => void;
}

export function IncomeForm({
    open,
    asOf,
    month,
    income,
    months,
    onSave,
    currency,
    onOpenChange,
}: Props) {
    // Draft state ends with the popup, so canceling cannot affect the next edit.
    const [kind, setKind] = useState<Income['kind']>(income?.kind ?? 'salary');
    const [error, setError] = useState('');
    const fieldPrefix = income?.id ?? 'new-income';
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!open) return;
        const fields = new FormData(event.currentTarget);
        const description = fields.get('description');
        const date = fields.get('date');
        const grossMinor = parseAmount(fields.get('gross'));
        const ssWithheldMinor = kind === 'salary' ? parseNonnegativeAmount(fields.get('ss')) : 0;
        const irsWithheldMinor = parseNonnegativeAmount(fields.get('irs'));
        if (
            typeof description !== 'string' ||
            !description.trim() ||
            description.trim().length > 80 ||
            !validBusinessDate(date) ||
            date > asOf ||
            !months.some((value) => date.startsWith(`${value}-`)) ||
            grossMinor === null ||
            ssWithheldMinor === null ||
            irsWithheldMinor === null
        ) {
            setError(
                'Check the amounts and date. Use a decimal point and an available sample month.',
            );
            return;
        }
        const record: Income = {
            kind,
            date,
            grossMinor,
            ssWithheldMinor,
            irsWithheldMinor,
            description: description.trim(),
            id: income?.id ?? crypto.randomUUID(),
        };
        try {
            incomeAfterWithholding(record);
        } catch {
            setError('Recorded SS and IRS cannot exceed gross income.');
            return;
        }
        setError('');
        onSave(record);
        onOpenChange(false);
    };
    const handleKindChange = (value: string | null) => {
        if (value === 'salary' || value === 'self-employed') setKind(value);
    };

    return (
        <form onSubmit={handleSubmit}>
            <FieldGroup className='gap-4'>
                <Field>
                    <FieldLabel htmlFor={`${fieldPrefix}-income-kind`}>Income type</FieldLabel>
                    <SelectMenu
                        value={kind}
                        onValueChange={handleKindChange}
                        items={[
                            { value: 'salary', label: 'Salary' },
                            { value: 'self-employed', label: 'Self-employed' },
                        ]}
                        trigger={{
                            size: 'sm',
                            id: `${fieldPrefix}-income-kind`,
                            className: 'w-full *:data-[slot=select-value]:whitespace-normal',
                        }}
                    />
                </Field>
                <Field>
                    <FieldLabel htmlFor={`${fieldPrefix}-income-description`}>
                        Description
                    </FieldLabel>
                    <Input
                        id={`${fieldPrefix}-income-description`}
                        name='description'
                        maxLength={80}
                        defaultValue={income?.description}
                        placeholder={
                            kind === 'salary' ? 'e.g. November salary' : 'e.g. Design project'
                        }
                        required
                    />
                </Field>
                <Field>
                    <FieldLabel htmlFor={`${fieldPrefix}-income-date`}>Received on</FieldLabel>
                    <DatePicker
                        id={`${fieldPrefix}-income-date`}
                        name='date'
                        label='income date'
                        max={asOf}
                        min={`${months.at(-1)}-01`}
                        defaultValue={
                            income?.date ?? (month === asOf.slice(0, 7) ? asOf : `${month}-01`)
                        }
                    />
                </Field>
                <AmountField
                    id={`${fieldPrefix}-income-gross`}
                    label='Gross income'
                    currency={currency}
                    name='gross'
                    defaultValue={income ? (income.grossMinor / 100).toFixed(2) : ''}
                    placeholder='0.00'
                    required
                >
                    <FieldDescription>
                        {kind === 'salary'
                            ? 'Gross pay before the SS and IRS recorded below.'
                            : 'Received income excluding VAT, before IRS withholding.'}
                    </FieldDescription>
                </AmountField>
                {kind === 'salary' && (
                    <AmountField
                        id={`${fieldPrefix}-income-ss`}
                        label='SS withheld'
                        currency={currency}
                        name='ss'
                        defaultValue={income ? (income.ssWithheldMinor / 100).toFixed(2) : '0.00'}
                        required
                    >
                        <FieldDescription>
                            Already deducted on your payslip, not another bill to pay.
                        </FieldDescription>
                    </AmountField>
                )}
                <AmountField
                    id={`${fieldPrefix}-income-irs`}
                    label='IRS withheld'
                    currency={currency}
                    name='irs'
                    defaultValue={income ? (income.irsWithheldMinor / 100).toFixed(2) : '0.00'}
                    required
                >
                    <FieldDescription>
                        Enter 0 if nothing was withheld. Final IRS assessment is separate.
                    </FieldDescription>
                </AmountField>
                {kind === 'self-employed' && (
                    <p className='text-muted-foreground text-sm leading-6'>
                        Track your assessed SS contributions separately under tax notices; they are
                        not salary withholding.
                    </p>
                )}
                {error && <FieldError>{error}</FieldError>}
                <DialogFooter>
                    <Button size='sm' type='submit'>
                        Save sample income
                    </Button>
                </DialogFooter>
            </FieldGroup>
        </form>
    );
}
