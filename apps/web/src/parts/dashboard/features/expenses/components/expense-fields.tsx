import { Input } from '@kivo/ui/primitive/input';
import { Field, FieldLabel, FieldDescription } from '@kivo/ui/primitive/field';
import {
    Select,
    SelectItem,
    SelectValue,
    SelectGroup,
    SelectTrigger,
    SelectContent,
} from '@kivo/ui/primitive/select';

import { categories } from '../../../helpers/finance';
import type { DashboardData } from '../../../helpers/finance';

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
            <Field data-invalid={!!error || undefined}>
                <FieldLabel htmlFor='expense-amount'>Amount (EUR)</FieldLabel>
                <Input
                    id='expense-amount'
                    name='amount'
                    inputMode='decimal'
                    placeholder='0.00'
                    value={amount}
                    onChange={handleAmountChange}
                    required
                    pattern='[0-9]+(\.[0-9]{1,2})?'
                    aria-describedby='expense-amount-help'
                    aria-invalid={!!error || undefined}
                />
                <FieldDescription id='expense-amount-help'>
                    Use a decimal point, for example 24.50.
                </FieldDescription>
            </Field>
            {isPersonal ? (
                <input type='hidden' name='payer' value={data.currentMemberId} />
            ) : (
                <Field>
                    <FieldLabel htmlFor='expense-payer'>Who paid?</FieldLabel>
                    <Select
                        name='payer'
                        defaultValue={data.currentMemberId}
                        items={data.members.map((member) => ({
                            value: member.id,
                            label:
                                member.id === data.currentMemberId
                                    ? `${member.name} (you)`
                                    : member.name,
                        }))}
                    >
                        <SelectTrigger id='expense-payer' className='w-full'>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                {data.members.map((member) => (
                                    <SelectItem key={member.id} value={member.id}>
                                        {member.name}
                                        {member.id === data.currentMemberId ? ' (you)' : ''}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>
            )}
            <div className='grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2'>
                <Field>
                    <FieldLabel htmlFor='expense-date'>Date</FieldLabel>
                    <Input
                        className='min-w-0'
                        id='expense-date'
                        name='date'
                        type='date'
                        required
                        defaultValue={month === data.asOf.slice(0, 7) ? data.asOf : `${month}-01`}
                        max={data.asOf}
                        min={`${data.months.at(-1)?.value}-01`}
                    />
                    <FieldDescription>Choose an available sample month.</FieldDescription>
                </Field>
                <Field>
                    <FieldLabel htmlFor='expense-category'>Category</FieldLabel>
                    <Select
                        name='category'
                        defaultValue='Groceries'
                        items={categories.map((value) => ({ value, label: value }))}
                    >
                        <SelectTrigger id='expense-category' className='w-full'>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                {categories.map((category) => (
                                    <SelectItem key={category} value={category}>
                                        {category}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>
            </div>
        </>
    );
}
