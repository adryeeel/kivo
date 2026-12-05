import { useState } from 'react';
import type { RefObject, FormEvent } from 'react';
import type { Expense, DashboardData, RecurringBill } from '@dashboard/model';

import { type BillAction, readBillSubmission } from '../helpers/submission';

export interface BillEditorOptions {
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

export function useBillEditor({
    data,
    month,
    action,
    onSave,
    onClose,
    onChange,
    onPayment,
    returnFocus,
    fallbackFocus,
}: BillEditorOptions) {
    const [open, setOpen] = useState(true);
    const [error, setError] = useState('');
    const [ending, setEnding] = useState(false);
    const editing = action.type === 'edit' ? action.bill : undefined;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const result = readBillSubmission(new FormData(event.currentTarget), action, data, month);
        if ('error' in result) {
            setError(result.error);
            return;
        }

        if ('payment' in result) {
            onPayment({ ...result.payment, id: crypto.randomUUID() });
        } else {
            const bill = { ...result.bill, id: editing?.id ?? crypto.randomUUID() };
            if (editing) onChange(editing.id, month, bill);
            else onSave(bill);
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
    const startEnding = () => setEnding(true);
    const cancelEnding = () => setEnding(false);

    return {
        open,
        error,
        ending,
        submit,
        editing,
        setOpen,
        confirmEnd,
        finalFocus,
        startEnding,
        cancelEnding,
        closeOnDismiss,
    };
}
