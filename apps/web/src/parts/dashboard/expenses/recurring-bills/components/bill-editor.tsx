import { useState } from 'react';
import type { RefObject } from 'react';
import { formatMonth } from '@dashboard/utils/month';
import { parseAmount } from '@dashboard/utils/money';
import { equalShares, isExpenseDate } from '@dashboard/expenses/rules';
import {
    categories,
    type Expense,
    type Category,
    type DashboardData,
    type RecurringBill,
} from '@dashboard/model';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { AmountField } from '@kivo/ui/internal/amount';
import { DatePicker } from '@kivo/ui/primitive/date-picker';
import { Field, FieldError, FieldGroup, FieldLabel } from '@kivo/ui/primitive/field';
import {
    Dialog,
    DialogTitle,
    DialogFooter,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

export type BillAction = { type: 'add' } | { type: 'pay' | 'edit'; bill: RecurringBill };

interface Props {
    action: BillAction;
    data: DashboardData;
    month: string;
    returnFocus: RefObject<HTMLButtonElement | null>;
    fallbackFocus: RefObject<HTMLButtonElement | null>;
    onClose: () => void;
    onSave: (bill: RecurringBill) => void;
    onPayment: (expense: Expense) => void;
    onChange: (id: string, month: string, replacement?: RecurringBill) => void;
}

const categoryOptions = categories.map((value) => ({ value, label: value }));

export function BillEditor({
    data,
    month,
    action,
    onSave,
    onClose,
    onChange,
    onPayment,
    returnFocus,
    fallbackFocus,
}: Props) {
    const [open, setOpen] = useState(true);
    const [error, setError] = useState('');
    const [ending, setEnding] = useState(false);
    const bill = action.type === 'add' ? undefined : action.bill;
    const paying = action.type === 'pay' ? action.bill : undefined;
    const editing = action.type === 'edit' ? action.bill : undefined;
    const monthLabel = formatMonth(month, data.workspace.locale);
    const memberOptions = data.members.map(({ id, name }) => ({ value: id, label: name }));
    const oldestMonth = data.months.at(-1)?.value;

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
                !memberOptions.some(({ value }) => value === payerId)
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
                    memberOptions.map(({ value }) => value),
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
            const version = {
                name,
                dueDay,
                category,
                amountMinor,
                startMonth: month,
                id: editing?.id ?? crypto.randomUUID(),
            };
            if (editing) onChange(editing.id, month, version);
            else onSave(version);
        }
        setOpen(false);
    };
    const confirmEnd = () => {
        if (editing) onChange(editing.id, month);
        setOpen(false);
    };
    const closeOnDismiss = (open: boolean) => {
        if (!open) onClose();
    };
    const finalFocus = () =>
        returnFocus.current?.isConnected ? returnFocus.current : fallbackFocus.current;

    const title = ending
        ? `End ${editing?.name}?`
        : paying
          ? `Record payment for ${paying.name}`
          : editing
            ? `Edit ${editing.name}`
            : 'Add recurring bill';
    const description = ending
        ? `This bill will stop appearing from ${monthLabel}. Earlier bills and recorded payments stay in your history.`
        : paying
          ? `Record the actual payment for ${monthLabel}. Every family member shares the cost evenly.`
          : editing
            ? `Changes apply from ${monthLabel} onward. Earlier months and recorded payments stay as they are.`
            : `This bill will repeat monthly starting in ${monthLabel}.`;

    return (
        <Dialog open={open} onOpenChange={setOpen} onOpenChangeComplete={closeOnDismiss}>
            <DialogContent finalFocus={finalFocus}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                {ending && (
                    <DialogFooter>
                        <Button variant='outline' onClick={() => setEnding(false)}>
                            Back to editing
                        </Button>
                        <Button variant='destructive' onClick={confirmEnd}>
                            Confirm end bill
                        </Button>
                    </DialogFooter>
                )}
                <form hidden={ending} onSubmit={submit}>
                    <FieldGroup className='gap-4'>
                        {!paying && (
                            <Field>
                                <FieldLabel htmlFor='bill-name'>Bill name</FieldLabel>
                                <Input
                                    id='bill-name'
                                    name='name'
                                    required
                                    maxLength={100}
                                    defaultValue={editing?.name}
                                />
                            </Field>
                        )}
                        <AmountField
                            id='bill-amount'
                            name='amount'
                            label={paying ? 'Amount paid' : 'Expected amount'}
                            currency={data.workspace.currency}
                            defaultValue={bill ? (bill.amountMinor / 100).toFixed(2) : ''}
                            required
                        />
                        {paying ? (
                            <>
                                <Field>
                                    <FieldLabel htmlFor='bill-payer'>Who paid?</FieldLabel>
                                    <SelectMenu
                                        name='payer'
                                        defaultValue={data.currentMemberId}
                                        items={memberOptions}
                                        trigger={{ id: 'bill-payer' }}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor='bill-date'>Payment date</FieldLabel>
                                    <DatePicker
                                        id='bill-date'
                                        name='date'
                                        label='payment date'
                                        defaultValue={data.asOf}
                                        min={oldestMonth && `${oldestMonth}-01`}
                                        max={data.asOf}
                                    />
                                </Field>
                            </>
                        ) : (
                            <>
                                <Field>
                                    <FieldLabel htmlFor='bill-day'>Due day of the month</FieldLabel>
                                    <Input
                                        id='bill-day'
                                        name='dueDay'
                                        type='number'
                                        min={1}
                                        max={31}
                                        required
                                        defaultValue={editing?.dueDay}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor='bill-category'>Category</FieldLabel>
                                    <SelectMenu
                                        name='category'
                                        defaultValue={editing?.category ?? 'Home'}
                                        items={categoryOptions}
                                        trigger={{ id: 'bill-category' }}
                                    />
                                </Field>
                            </>
                        )}
                        {error && <FieldError>{error}</FieldError>}
                        <DialogFooter>
                            {editing && (
                                <Button variant='outline' onClick={() => setEnding(true)}>
                                    End bill
                                </Button>
                            )}
                            <Button type='submit'>
                                {paying ? 'Save payment' : 'Save recurring bill'}
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
