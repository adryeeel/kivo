import { useRef, useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { Badge } from '@kivo/ui/primitive/badge';
import { Button } from '@kivo/ui/primitive/button';
import { DatePicker } from '@kivo/ui/primitive/date-picker';
import { PlusIcon, ChevronRightIcon } from '@kivo/ui/icons/symbols';
import { Field, FieldError, FieldGroup, FieldLabel } from '@kivo/ui/primitive/field';
import {
    Card,
    CardTitle,
    CardAction,
    CardHeader,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';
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
    DialogFooter,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { getHouseholdPlan } from '../../helpers/household-plan';
import { ExpenseDetails } from '../expenses/components/expense-details';
import type { Expense, Category, DashboardData, RecurringBill } from '../../helpers/finance';
import {
    categories,
    equalShares,
    formatMoney,
    formatMonth,
    parseAmount,
    isExpenseDate,
} from '../../helpers/finance';

interface Props {
    data: DashboardData;
    month: string;
    onSave: (bill: RecurringBill) => void;
    onPayment: (expense: Expense) => void;
}

export function RecurringBills({ data, month, onSave, onPayment }: Props) {
    const plan = getHouseholdPlan(data, month);
    const [editor, setEditor] = useState<'new' | RecurringBill | null>(null);
    const [receipt, setReceipt] = useState<Expense | null>(null);
    const receiptTrigger = useRef<HTMLButtonElement>(null);
    const [error, setError] = useState('');
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const monthLabel = formatMonth(month, data.workspace.locale);
    const dueDateFormat = new Intl.DateTimeFormat(data.workspace.locale, {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    });
    const paying = editor !== null && editor !== 'new' ? editor : null;
    const closeEditor = () => {
        setEditor(null);
        setError('');
    };
    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const amountMinor = parseAmount(fields.get('amount'));
        if (!amountMinor) {
            setError('Enter a positive amount, such as 24.50.');
            return;
        }
        if (paying) {
            const date = fields.get('date');
            const payerId = fields.get('payer');
            if (
                typeof date !== 'string' ||
                typeof payerId !== 'string' ||
                !isExpenseDate(date, data) ||
                !data.members.some((member) => member.id === payerId)
            ) {
                setError('Choose a household member and a valid payment date.');
                return;
            }
            onPayment({
                date,
                payerId,
                amountMinor,
                id: crypto.randomUUID(),
                description: paying.name,
                category: paying.category,
                bill: { month, id: paying.id },
                shares: equalShares(
                    amountMinor,
                    data.members.map(({ id }) => id),
                ),
            });
        } else {
            const enteredName = fields.get('name');
            const name = typeof enteredName === 'string' ? enteredName.trim() : '';
            const category = fields.get('category') as Category;
            const dueDay = Number(fields.get('dueDay'));
            if (
                !name ||
                name.length > 100 ||
                !categories.includes(category) ||
                !Number.isInteger(dueDay) ||
                dueDay < 1 ||
                dueDay > 31
            ) {
                setError('Enter a name, category and a due day from 1 to 31.');
                return;
            }
            onSave({
                name,
                dueDay,
                category,
                amountMinor,
                startMonth: month,
                id: crypto.randomUUID(),
            });
        }
        closeEditor();
    };

    return (
        <>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle>
                        <h2>Monthly summary</h2>
                    </CardTitle>
                    <CardDescription>{monthLabel}</CardDescription>
                </CardHeader>
                <CardContent>
                    <dl className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
                        {(
                            [
                                ['Recurring bill plan', plan.planned],
                                ['Bills paid', plan.paid],
                                ['Bills still due', plan.due],
                                ['One-off expenses', plan.oneOff],
                            ] as const
                        ).map(([label, amount]) => (
                            <div key={label} className='min-w-0'>
                                <dt className='text-muted-foreground'>{label}</dt>
                                <dd className='font-heading text-xl font-semibold wrap-anywhere tabular-nums'>
                                    {money(amount)}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </CardContent>
            </Card>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle>
                        <h2>Recurring bills</h2>
                    </CardTitle>
                    <CardDescription className='col-span-full'>
                        Monthly bills split evenly across the family.
                    </CardDescription>
                    <CardAction className='row-span-1 -mt-1.5 -mr-3'>
                        <Button
                            size='sm'
                            variant='ghost'
                            className='pointer-coarse:min-h-11'
                            onClick={() => setEditor('new')}
                        >
                            <PlusIcon aria-hidden='true' data-icon='inline-start' />
                            Add bill
                        </Button>
                    </CardAction>
                </CardHeader>
                <CardContent>
                    {plan.bills.length === 0 ? (
                        <p className='text-muted-foreground'>No recurring bills this month.</p>
                    ) : (
                        <ul className='divide-y'>
                            {plan.bills.map(({ bill, dueDate, payment }) => (
                                <li
                                    key={bill.id}
                                    className='flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0'
                                >
                                    <div className='min-w-0 flex-1 basis-32'>
                                        <p className='font-medium wrap-anywhere'>{bill.name}</p>
                                        <p className='text-muted-foreground text-sm'>
                                            {payment
                                                ? `Paid by ${data.members.find(({ id }) => id === payment.payerId)?.name ?? 'Unknown'}`
                                                : `Due ${dueDateFormat.format(new Date(dueDate))}`}
                                        </p>
                                    </div>
                                    <div className='flex min-w-0 flex-wrap items-center gap-2'>
                                        <span className='font-semibold tabular-nums'>
                                            {money(payment?.amountMinor ?? bill.amountMinor)}
                                        </span>
                                        {payment ? (
                                            <Button
                                                variant='ghost'
                                                size='icon-sm'
                                                className='text-muted-foreground hover:text-foreground pointer-coarse:size-11'
                                                aria-label={`View ${bill.name} payment`}
                                                aria-haspopup='dialog'
                                                onClick={(event) => {
                                                    receiptTrigger.current = event.currentTarget;
                                                    setReceipt(payment);
                                                }}
                                            >
                                                <ChevronRightIcon aria-hidden='true' />
                                            </Button>
                                        ) : month > data.asOf.slice(0, 7) ? (
                                            <Badge variant='secondary'>Upcoming</Badge>
                                        ) : (
                                            <Button
                                                variant='outline'
                                                size='sm'
                                                className='pointer-coarse:min-h-11'
                                                aria-label={`Record payment for ${bill.name}`}
                                                onClick={() => setEditor(bill)}
                                            >
                                                Record payment
                                            </Button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
            <Dialog
                open={editor !== null}
                onOpenChange={(open) => {
                    if (!open) closeEditor();
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {paying ? `Record payment for ${paying.name}` : 'Add recurring bill'}
                        </DialogTitle>
                        <DialogDescription>
                            {paying
                                ? `Record the actual payment for ${monthLabel}. Every family member shares the cost evenly.`
                                : `This bill will repeat monthly starting in ${monthLabel}.`}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submit}>
                        <FieldGroup className='gap-4'>
                            {!paying && (
                                <Field>
                                    <FieldLabel htmlFor='bill-name'>Bill name</FieldLabel>
                                    <Input id='bill-name' name='name' required maxLength={100} />
                                </Field>
                            )}
                            <Field>
                                <FieldLabel htmlFor='bill-amount'>
                                    {paying ? 'Amount paid (EUR)' : 'Expected amount (EUR)'}
                                </FieldLabel>
                                <Input
                                    id='bill-amount'
                                    name='amount'
                                    inputMode='decimal'
                                    required
                                    defaultValue={
                                        paying ? (paying.amountMinor / 100).toFixed(2) : ''
                                    }
                                />
                            </Field>
                            {paying ? (
                                <>
                                    <Field>
                                        <FieldLabel htmlFor='bill-payer'>Who paid?</FieldLabel>
                                        <Select
                                            name='payer'
                                            defaultValue={data.currentMemberId}
                                            items={data.members.map(({ id, name }) => ({
                                                value: id,
                                                label: name,
                                            }))}
                                        >
                                            <SelectTrigger id='bill-payer' className='w-full'>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    {data.members.map(({ id, name }) => (
                                                        <SelectItem key={id} value={id}>
                                                            {name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor='bill-date'>Payment date</FieldLabel>
                                        <DatePicker
                                            id='bill-date'
                                            name='date'
                                            label='payment date'
                                            defaultValue={data.asOf}
                                            min={`${data.months.at(-1)?.value}-01`}
                                            max={data.asOf}
                                        />
                                    </Field>
                                </>
                            ) : (
                                <>
                                    <Field>
                                        <FieldLabel htmlFor='bill-day'>
                                            Due day of the month
                                        </FieldLabel>
                                        <Input
                                            id='bill-day'
                                            name='dueDay'
                                            type='number'
                                            min={1}
                                            max={31}
                                            required
                                        />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor='bill-category'>Category</FieldLabel>
                                        <Select
                                            name='category'
                                            defaultValue='Home'
                                            items={categories.map((category) => ({
                                                label: category,
                                                value: category,
                                            }))}
                                        >
                                            <SelectTrigger id='bill-category' className='w-full'>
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
                                </>
                            )}
                            {error && <FieldError>{error}</FieldError>}
                            <DialogFooter>
                                <Button type='submit'>
                                    {paying ? 'Save payment' : 'Save recurring bill'}
                                </Button>
                            </DialogFooter>
                        </FieldGroup>
                    </form>
                </DialogContent>
            </Dialog>
            <ExpenseDetails
                data={data}
                expense={receipt}
                returnFocus={receiptTrigger}
                onClose={() => setReceipt(null)}
            />
        </>
    );
}
