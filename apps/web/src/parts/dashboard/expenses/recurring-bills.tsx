import { useRef, useState } from 'react';
import { formatMoney, formatMonth } from '@dashboard/finance';
import type { Expense, DashboardData, RecurringBill } from '@dashboard/finance';
import {
    isBillActive,
    getHouseholdPlan,
    getBillChangeMonth,
} from '@dashboard/helpers/household-plan';

import { Badge } from '@kivo/ui/primitive/badge';
import { Button } from '@kivo/ui/primitive/button';
import { PlusIcon, PencilIcon, ChevronRightIcon } from '@kivo/ui/icons/symbols';
import {
    Card,
    CardTitle,
    CardAction,
    CardHeader,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import { BillEditor } from './components/bill-editor';
import type { BillAction } from './components/bill-editor';
import { ExpenseDetails } from './components/expense-details';

interface Props {
    data: DashboardData;
    month: string;
    onSave: (bill: RecurringBill) => void;
    onPayment: (expense: Expense) => void;
    onChange: (id: string, month: string, replacement?: RecurringBill) => void;
}

export function RecurringBills({ data, month, onSave, onChange, onPayment }: Props) {
    const plan = getHouseholdPlan(data, month);
    const [editor, setEditor] = useState<{ action: BillAction; month: string } | null>(null);
    const [receipt, setReceipt] = useState<Expense | null>(null);
    const receiptTrigger = useRef<HTMLButtonElement>(null);
    const addButton = useRef<HTMLButtonElement>(null);
    const editorTrigger = useRef<HTMLButtonElement>(null);
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const monthLabel = formatMonth(month, data.workspace.locale);
    const dueDateFormat = new Intl.DateTimeFormat(data.workspace.locale, {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    });
    const openEditor = (trigger: HTMLButtonElement, action: BillAction, effectiveMonth = month) => {
        editorTrigger.current = trigger;
        setEditor({ action, month: effectiveMonth });
    };

    return (
        <>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2'>Monthly summary</CardTitle>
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
                    <CardTitle as='h2'>Recurring bills</CardTitle>
                    <CardDescription className='col-span-full'>
                        Monthly bills split evenly across the family.
                    </CardDescription>
                    <CardAction className='row-span-1 -mt-1.5 -mr-3'>
                        <Button
                            size='sm'
                            variant='ghost'
                            className='pointer-coarse:min-h-11'
                            ref={addButton}
                            aria-haspopup='dialog'
                            onClick={(event) => openEditor(event.currentTarget, { type: 'add' })}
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
                            {plan.bills.map(({ bill, dueDate, payment }) => {
                                const effectiveMonth = getBillChangeMonth(data, bill.id, month);
                                const editable = data.recurringBills?.find(
                                    (version) =>
                                        version.id === bill.id &&
                                        isBillActive(version, effectiveMonth),
                                );
                                return (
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
                                                        receiptTrigger.current =
                                                            event.currentTarget;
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
                                                    aria-haspopup='dialog'
                                                    onClick={(event) =>
                                                        openEditor(event.currentTarget, {
                                                            bill,
                                                            type: 'pay',
                                                        })
                                                    }
                                                >
                                                    Record payment
                                                </Button>
                                            )}
                                            {editable && (
                                                <Button
                                                    variant='ghost'
                                                    size='icon-sm'
                                                    className='text-muted-foreground hover:text-foreground pointer-coarse:size-11'
                                                    aria-label={`Edit ${bill.name}`}
                                                    aria-haspopup='dialog'
                                                    onClick={(event) =>
                                                        openEditor(
                                                            event.currentTarget,
                                                            { type: 'edit', bill: editable },
                                                            effectiveMonth,
                                                        )
                                                    }
                                                >
                                                    <PencilIcon aria-hidden='true' />
                                                </Button>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </CardContent>
            </Card>
            {editor && (
                <BillEditor
                    {...editor}
                    data={data}
                    returnFocus={editorTrigger}
                    fallbackFocus={addButton}
                    onClose={() => setEditor(null)}
                    onSave={onSave}
                    onPayment={onPayment}
                    onChange={onChange}
                />
            )}
            <ExpenseDetails
                data={data}
                expense={receipt}
                returnFocus={receiptTrigger}
                onClose={() => setReceipt(null)}
            />
        </>
    );
}
