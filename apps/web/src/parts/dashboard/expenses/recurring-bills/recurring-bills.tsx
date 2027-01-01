import { useRef, useState } from 'react';
import { formatMoney } from '@dashboard/utils/money';
import { formatMonth } from '@dashboard/utils/month';
import type { Expense, DashboardData, RecurringBill } from '@dashboard/model';
import {
    isBillActive,
    getHouseholdPlan,
    getBillChangeMonth,
} from '@dashboard/helpers/household-plan';

import { Badge } from '@kivo/ui/primitive/badge';
import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';
import {
    Card,
    CardTitle,
    CardAction,
    CardHeader,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';
import {
    Dialog,
    DialogTitle,
    DialogClose,
    DialogFooter,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { ExpenseDetails } from '../components/expense-details';

import { BillMenu } from './components/bill-menu';
import { BillEditor } from './components/bill-editor';
import type { BillAction } from './helpers/submission';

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
    const [details, setDetails] = useState<{ bill: RecurringBill; dueLabel: string } | null>(null);
    const pendingPayment = useRef<RecurringBill | null>(null);
    const receiptTrigger = useRef<HTMLButtonElement>(null);
    const addButton = useRef<HTMLButtonElement>(null);
    const editorTrigger = useRef<HTMLButtonElement>(null);
    const upcoming = month > data.asOf.slice(0, 7);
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

    const closeDetails = (open: boolean) => {
        if (!open) setDetails(null);
    };

    const queuePayment = () => {
        pendingPayment.current = details?.bill ?? null;
    };
    const afterDetailsTransition = (open: boolean) => {
        if (open || !pendingPayment.current) return;

        const bill = pendingPayment.current;
        pendingPayment.current = null;
        if (receiptTrigger.current) openEditor(receiptTrigger.current, { bill, type: 'pay' });
    };

    return (
        <>
            <Card
                size='sm'
                variant='outline'
                className='from-primary/10 @container bg-linear-to-br to-transparent to-90%'
            >
                <CardHeader>
                    <CardTitle as='h2'>Monthly summary</CardTitle>
                    <CardDescription>{monthLabel}</CardDescription>
                </CardHeader>
                <CardContent>
                    <dl className='grid grid-cols-2 gap-4 @min-[40rem]:grid-cols-4'>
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
                            variant='ghost'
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
                                const dueLabel = dueDateFormat.format(new Date(dueDate));
                                const showDetails = (trigger: HTMLButtonElement) => {
                                    receiptTrigger.current = trigger;
                                    if (payment) setReceipt(payment);
                                    else setDetails({ bill, dueLabel });
                                };
                                const edit = editable
                                    ? (trigger: HTMLButtonElement) =>
                                          openEditor(
                                              trigger,
                                              { type: 'edit', bill: editable },
                                              effectiveMonth,
                                          )
                                    : undefined;
                                return (
                                    <li
                                        key={bill.id}
                                        className='flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0'
                                    >
                                        <div className='min-w-0 flex-1'>
                                            <p className='font-medium wrap-anywhere'>{bill.name}</p>
                                            <p className='text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-sm'>
                                                {payment
                                                    ? `Paid by ${data.members.find(({ id }) => id === payment.payerId)?.name ?? 'Unknown'}`
                                                    : `Due ${dueLabel}`}
                                                {upcoming && !payment && (
                                                    <Badge variant='secondary'>Upcoming</Badge>
                                                )}
                                            </p>
                                        </div>
                                        <div className='flex min-w-0 items-center gap-1.5 sm:gap-2'>
                                            <span className='text-right font-semibold wrap-anywhere tabular-nums'>
                                                {money(payment?.amountMinor ?? bill.amountMinor)}
                                            </span>
                                            <BillMenu
                                                name={bill.name}
                                                onDetails={showDetails}
                                                onEdit={edit}
                                            />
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
            <Dialog
                open={details !== null}
                onOpenChange={closeDetails}
                onOpenChangeComplete={afterDetailsTransition}
            >
                <DialogContent finalFocus={receiptTrigger}>
                    <DialogHeader>
                        <DialogTitle>{details?.bill.name}</DialogTitle>
                        <DialogDescription>Recurring bill · {monthLabel}</DialogDescription>
                    </DialogHeader>
                    {details && (
                        <dl className='grid grid-cols-2 gap-4'>
                            <div>
                                <dt className='text-muted-foreground'>Expected amount</dt>
                                <dd className='font-medium tabular-nums'>
                                    {money(details.bill.amountMinor)}
                                </dd>
                            </div>
                            <div>
                                <dt className='text-muted-foreground'>Due date</dt>
                                <dd className='font-medium'>{details.dueLabel}</dd>
                            </div>
                            <div>
                                <dt className='text-muted-foreground'>Category</dt>
                                <dd className='font-medium'>{details.bill.category}</dd>
                            </div>
                            <div>
                                <dt className='text-muted-foreground'>Split</dt>
                                <dd className='font-medium'>Evenly across the family</dd>
                            </div>
                        </dl>
                    )}
                    {details && !upcoming && (
                        <DialogFooter>
                            <DialogClose render={<Button />} onClick={queuePayment}>
                                Record payment
                            </DialogClose>
                        </DialogFooter>
                    )}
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
