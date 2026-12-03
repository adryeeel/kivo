import { Input } from '@kivo/ui/primitive/input';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { DatePicker } from '@kivo/ui/primitive/date-picker';
import { Field, FieldLabel, FieldDescription } from '@kivo/ui/primitive/field';

import { categories } from '@/parts/dashboard/helpers/finance';
import type { DashboardData } from '@/parts/dashboard/helpers/finance';
import { AmountField } from '@/parts/dashboard/components/amount-field';

interface Props {
    data: DashboardData;
    month: string;
    amount: string;
    error: string;
    onAmountChange: (value: string) => void;
}

export function ExpenseFields({ data, month, error, amount, onAmountChange }: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        onAmountChange(event.target.value);
    };

    return (
        <>
            <Field>
                <FieldLabel htmlFor='expense-description'>What was it for?</FieldLabel>
                <Input
                    id='expense-description'
                    name='description'
                    placeholder='e.g. The weekly shop'
                    required
                    maxLength={100}
                />
            </Field>
            <AmountField
                id='expense-amount'
                label='Amount'
                currency={data.workspace.currency}
                name='amount'
                placeholder='0.00'
                value={amount}
                onChange={handleAmountChange}
                required
                pattern='[0-9]+(\.[0-9]{1,2})?'
                aria-describedby='expense-amount-help'
                aria-invalid={!!error || undefined}
            >
                <FieldDescription id='expense-amount-help'>
                    Use a decimal point, for example 24.50.
                </FieldDescription>
            </AmountField>
            {isPersonal ? (
                <input type='hidden' name='payer' value={data.currentMemberId} />
            ) : (
                <Field>
                    <FieldLabel htmlFor='expense-payer'>Who paid?</FieldLabel>
                    <SelectMenu
                        name='payer'
                        defaultValue={data.currentMemberId}
                        items={data.members.map((member) => ({
                            value: member.id,
                            label:
                                member.id === data.currentMemberId
                                    ? `${member.name} (you)`
                                    : member.name,
                        }))}
                        trigger={{ id: 'expense-payer' }}
                    />
                </Field>
            )}
            <div className='grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2'>
                <Field>
                    <FieldLabel htmlFor='expense-date'>Date</FieldLabel>
                    <DatePicker
                        id='expense-date'
                        name='date'
                        label='expense date'
                        defaultValue={month === data.asOf.slice(0, 7) ? data.asOf : `${month}-01`}
                        max={data.asOf}
                        min={`${data.months.at(-1)?.value}-01`}
                    />
                    <FieldDescription>Choose an available sample month.</FieldDescription>
                </Field>
                <Field>
                    <FieldLabel htmlFor='expense-category'>Category</FieldLabel>
                    <SelectMenu
                        name='category'
                        defaultValue='Groceries'
                        items={categories.map((value) => ({ value, label: value }))}
                        trigger={{ id: 'expense-category' }}
                    />
                </Field>
            </div>
        </>
    );
}
