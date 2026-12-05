import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { AmountField } from '@kivo/ui/internal/amount';
import { DialogFooter } from '@kivo/ui/primitive/dialog';
import { DatePicker } from '@kivo/ui/primitive/date-picker';
import {
    Field,
    FieldLabel,
    FieldGroup,
    FieldError,
    FieldDescription,
} from '@kivo/ui/primitive/field';

import { useIncomeForm, type IncomeFormOptions } from '../hooks/use-income-form';

interface Props extends IncomeFormOptions {
    month: string;
    currency: string;
}

export function IncomeForm(props: Props) {
    const { asOf, month, income, months, currency } = props;
    const { kind, error, handleSubmit, handleKindChange } = useIncomeForm(props);
    const fieldPrefix = income?.id ?? 'new-income';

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
                    <Button type='submit'>Save sample income</Button>
                </DialogFooter>
            </FieldGroup>
        </form>
    );
}
