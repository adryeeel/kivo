import { useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';
import {
    Field,
    FieldGroup,
    FieldLabel,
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
    DialogTrigger,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { Expense, Category, DashboardData } from '../helpers/finance';
import { categories, equalShares, formatMoney, parseAmount } from '../helpers/finance';

interface Props {
    data: DashboardData;
    month: string;
    onSave: (expense: Expense) => void;
}

export function AddExpense({ data, month, onSave }: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const [open, setOpen] = useState(false);
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');
    const amountMinor = parseAmount(amount);
    const shares = amountMinor
        ? equalShares(
              amountMinor,
              data.members.map((member) => member.id),
          )
        : [];

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (!next) {
                    setAmount('');
                    setError('');
                }
            }}
        >
            <DialogTrigger render={<Button size='sm' />}>
                <PlusIcon aria-hidden='true' data-icon='inline-start' />
                Add expense
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {isPersonal ? 'Add a personal expense' : 'Add a shared expense'}
                    </DialogTitle>
                    <DialogDescription>
                        {isPersonal
                            ? 'Save an expense to your personal space. Sample changes reset on reload.'
                            : 'Record an expense and split it with your family. Changes last until you reload.'}
                    </DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!open) return;
                        const fields = new FormData(event.currentTarget);
                        const descriptionInput = fields.get('description');
                        const date = fields.get('date');
                        const payerId = fields.get('payer');
                        const category = fields.get('category');

                        if (
                            typeof descriptionInput !== 'string' ||
                            typeof date !== 'string' ||
                            typeof payerId !== 'string' ||
                            typeof category !== 'string'
                        ) {
                            setError('Complete every expense field.');
                            return;
                        }

                        const description = descriptionInput.trim();
                        const validDate =
                            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
                            !Number.isNaN(Date.parse(date)) &&
                            new Date(`${date}T12:00:00Z`).toISOString().slice(0, 10) === date;

                        if (
                            !amountMinor ||
                            !description ||
                            description.length > 100 ||
                            !validDate ||
                            date > data.asOf ||
                            !data.months.some((item) => date.startsWith(`${item.value}-`)) ||
                            !data.members.some((member) => member.id === payerId) ||
                            !categories.includes(category as Category)
                        ) {
                            setError(
                                'Check the description, amount and family member. Choose an available sample month and use an amount such as 24.50.',
                            );
                            return;
                        }

                        onSave({
                            date,
                            shares,
                            payerId,
                            description,
                            amountMinor,
                            id: crypto.randomUUID(),
                            category: category as Category,
                        });
                        setOpen(false);
                        setAmount('');
                        setError('');
                    }}
                >
                    <FieldGroup className='gap-5'>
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
                                onChange={(event) => {
                                    setAmount(event.target.value);
                                    setError('');
                                }}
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
                                                    {member.id === data.currentMemberId
                                                        ? ' (you)'
                                                        : ''}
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
                                    defaultValue={
                                        month === data.asOf.slice(0, 7) ? data.asOf : `${month}-01`
                                    }
                                    max={data.asOf}
                                    min={`${data.months.at(-1)?.value}-01`}
                                />
                                <FieldDescription>
                                    Choose an available sample month.
                                </FieldDescription>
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
                        {isPersonal ? (
                            <FieldDescription>
                                This expense stays in your personal workspace and won’t appear in
                                the family ledger.
                            </FieldDescription>
                        ) : (
                            <fieldset className='bg-muted flex min-w-0 flex-col gap-3 rounded-2xl p-4'>
                                <legend className='sr-only'>
                                    Equal split between all family members
                                </legend>
                                <p className='text-sm font-medium'>Split equally with everyone</p>
                                <dl className='flex flex-col gap-2 text-sm'>
                                    {data.members.map((member) => (
                                        <div
                                            key={member.id}
                                            className='flex flex-wrap justify-between gap-3'
                                        >
                                            <dt className='text-muted-foreground'>
                                                {member.name}
                                                {member.id === data.currentMemberId ? ' (you)' : ''}
                                            </dt>
                                            <dd className='tabular-nums'>
                                                {formatMoney(
                                                    shares.find(
                                                        (share) => share.memberId === member.id,
                                                    )?.amountMinor ?? 0,
                                                    data.workspace,
                                                )}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </fieldset>
                        )}
                        {error && <FieldError>{error}</FieldError>}
                        <DialogFooter>
                            <Button size='sm' type='submit' className='ml-auto'>
                                Add sample expense
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
