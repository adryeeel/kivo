import { useId, useRef, useState, useEffect } from 'react';

import type { Debt } from '../model';
import { debtMonth, paymentStatus } from '../payments';
import {
    getRepaymentRows,
    getRepaymentPage,
    type RepaymentRow,
} from '../helpers/repayment-schedule';

import type { useDebtPlan } from './use-debt-plan';

const pageSize = 6;

interface Options {
    asOf: string;
    debts: Debt[];
    reviewMonth?: string;
    planState: ReturnType<typeof useDebtPlan>;
}

export function useRepaymentSchedule({ asOf, debts, planState, reviewMonth }: Options) {
    const { plan, total, projection, monthLabel, setPaymentPaid } = planState;
    const [selectedYear, setYear] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const months = projection?.status === 'paid-off' ? projection.months : [];
    const reviewIndex = reviewMonth
        ? months.findIndex(({ month }) => debtMonth(asOf, month) === reviewMonth)
        : -1;
    const [page, setPage] = useState(() => Math.floor(Math.max(0, reviewIndex) / pageSize));
    const [expanded, setExpanded] = useState<number | undefined>(() => months[reviewIndex]?.month);
    const reviewTrigger = useRef<HTMLButtonElement>(null);
    const [notice, setNotice] = useState('');
    const [currentMonth] = useState(() => new Date().toISOString().slice(0, 7));
    const heading = useRef<HTMLHeadingElement>(null);
    const id = useId();

    useEffect(() => {
        reviewTrigger.current?.focus();
    }, []);

    const payments = getRepaymentRows(total === 0 ? [] : months, asOf, plan, currentMonth);
    const currentPayment = payments.find(({ month }) => month === currentMonth);
    const settledPayment =
        currentPayment?.status === 'paid' && !payments.some(({ status }) => status === 'overdue')
            ? currentPayment
            : undefined;
    const paymentPage = getRepaymentPage(payments, selectedYear, statusFilter, page, pageSize);
    const debtNames = new Map(debts.map(({ id, name }) => [id, name]));

    const showPage = (nextPage: number) => {
        setPage(nextPage);
        setExpanded(undefined);
    };
    const changeYear = (value: string) => {
        setYear(value);
        showPage(0);
    };
    const changeStatus = (value: string) => {
        setStatusFilter(value);
        showPage(0);
    };
    const togglePayment = (month: number) => {
        setExpanded((previous) => (previous === month ? undefined : month));
    };
    const previousPage = () => showPage(paymentPage.shownPage - 1);
    const nextPage = () => showPage(paymentPage.shownPage + 1);

    const changePayment = (
        { month, status, payment, scheduled, paidCount }: RepaymentRow,
        debtId: string,
        checked: boolean,
    ) => {
        const count = paidCount + (checked ? 1 : -1);
        const nextStatus = paymentStatus(month, currentMonth, count === scheduled.length);

        if (statusFilter !== 'all' && nextStatus !== status) {
            heading.current?.focus();
            showPage(paymentPage.shownPage);
        }

        setPaymentPaid(month, debtId, checked, scheduled);
        setNotice(
            `${debtNames.get(debtId)}, ${monthLabel(payment.month)}, marked ${checked ? 'paid' : 'unpaid'}.`,
        );
    };

    return {
        id,
        notice,
        heading,
        expanded,
        nextPage,
        debtNames,
        changeYear,
        paymentPage,
        statusFilter,
        changeStatus,
        previousPage,
        reviewTrigger,
        togglePayment,
        changePayment,
        settledPayment,
    };
}
