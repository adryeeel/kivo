import { useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { PlusIcon } from '@kivo/ui/icons/symbols';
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

import type { Income } from '../helpers/income';
import { parseAmount } from '../helpers/finance';
import {
    validBusinessDate,
    parseNonnegativeAmount,
    incomeAfterWithholding,
} from '../helpers/income';

interface Props {
    income?: Income;
    open: boolean;
    month: string;
    asOf: string;
    months: string[];
    onOpenChange: (open: boolean) => void;
    onSave: (income: Income) => void;
}

export function AddIncome(props: Pick<Props, 'month' | 'months' | 'asOf' | 'onSave'>) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button size='sm' aria-haspopup='dialog' onClick={() => setOpen(true)}>
                <PlusIcon data-icon='inline-start' aria-hidden='true' />
                Add income
            </Button>
            <IncomeEditor {...props} open={open} onOpenChange={setOpen} />
        </>
    );
}

export function IncomeEditor({ open, income, ...props }: Props) {
    return (
        <Dialog open={open} onOpenChange={props.onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {income ? 'Update private income' : 'Add private income'}
                    </DialogTitle>
                    <DialogDescription>
                        Income and tax details stay in Personal. Enter actual payslip or receipt
                        amounts; this preview does not calculate statutory tax.
                    </DialogDescription>
                </DialogHeader>
                <IncomeForm open={open} income={income} {...props} />
            </DialogContent>
        </Dialog>
    );
}

function IncomeForm({ open, asOf, month, income, months, onSave, onOpenChange }: Props) {
    // Draft state ends with the popup, so canceling cannot affect the next edit.
    const [kind, setKind] = useState<Income['kind']>(income?.kind ?? 'salary');
    const [error, setError] = useState('');
    const fieldPrefix = income?.id ?? 'new-income';

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                if (!open) return;
                const fields = new FormData(event.currentTarget);
                const description = fields.get('description');
                const date = fields.get('date');
                const grossMinor = parseAmount(fields.get('gross'));
                const ssWithheldMinor =
                    kind === 'salary' ? parseNonnegativeAmount(fields.get('ss')) : 0;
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
            }}
        >
            <FieldGroup className='gap-4'>
                <Field>
                    <FieldLabel htmlFor={`${fieldPrefix}-income-kind`}>Income type</FieldLabel>
                    <Select
                        value={kind}
                        onValueChange={(value) => {
                            if (value === 'salary' || value === 'self-employed') setKind(value);
                        }}
                        items={[
                            { value: 'salary', label: 'Salary' },
                            { value: 'self-employed', label: 'Self-employed' },
                        ]}
                    >
                        <SelectTrigger
                            id={`${fieldPrefix}-income-kind`}
                            size='sm'
                            className='w-full *:data-[slot=select-value]:whitespace-normal'
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectItem value='salary'>Salary</SelectItem>
                                <SelectItem value='self-employed'>Self-employed</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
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
                    <Input
                        id={`${fieldPrefix}-income-date`}
                        type='date'
                        name='date'
                        max={asOf}
                        min={`${months.at(-1)}-01`}
                        defaultValue={
                            income?.date ?? (month === asOf.slice(0, 7) ? asOf : `${month}-01`)
                        }
                        required
                    />
                </Field>
                <Field>
                    <FieldLabel htmlFor={`${fieldPrefix}-income-gross`}>
                        Gross income (EUR)
                    </FieldLabel>
                    <Input
                        id={`${fieldPrefix}-income-gross`}
                        name='gross'
                        inputMode='decimal'
                        defaultValue={income ? (income.grossMinor / 100).toFixed(2) : ''}
                        placeholder='0.00'
                        required
                    />
                    <FieldDescription>
                        {kind === 'salary'
                            ? 'Gross pay before the SS and IRS recorded below.'
                            : 'Received income excluding VAT, before IRS withholding.'}
                    </FieldDescription>
                </Field>
                {kind === 'salary' && (
                    <Field>
                        <FieldLabel htmlFor={`${fieldPrefix}-income-ss`}>
                            SS withheld (EUR)
                        </FieldLabel>
                        <Input
                            id={`${fieldPrefix}-income-ss`}
                            name='ss'
                            inputMode='decimal'
                            defaultValue={
                                income ? (income.ssWithheldMinor / 100).toFixed(2) : '0.00'
                            }
                            required
                        />
                        <FieldDescription>
                            Already deducted on your payslip, not another bill to pay.
                        </FieldDescription>
                    </Field>
                )}
                <Field>
                    <FieldLabel htmlFor={`${fieldPrefix}-income-irs`}>
                        IRS withheld (EUR)
                    </FieldLabel>
                    <Input
                        id={`${fieldPrefix}-income-irs`}
                        name='irs'
                        inputMode='decimal'
                        defaultValue={income ? (income.irsWithheldMinor / 100).toFixed(2) : '0.00'}
                        required
                    />
                    <FieldDescription>
                        Enter 0 if nothing was withheld. Final IRS assessment is separate.
                    </FieldDescription>
                </Field>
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
