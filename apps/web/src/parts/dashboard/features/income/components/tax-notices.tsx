import { useRef, useState, useEffect } from 'react';

import { Empty, EmptyTitle, EmptyHeader, EmptyDescription } from '@kivo/ui/primitive/empty';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import type { DashboardData } from '@/parts/dashboard/helpers/finance';

import type { TaxNotice, TaxPayment } from '../helpers/income';

import { TaxNoticeRow } from './tax-notice';
import { AddTaxNotice } from './add-tax-notice';
import { TaxPaymentDialog } from './tax-payment-dialog';

interface Props {
    data: DashboardData;
    reviewNoticeId?: string;
    onNotice: (notice: TaxNotice) => void;
    onPayment: (noticeId: string, payment: TaxPayment) => void;
}

export function TaxNotices({ data, onNotice, onPayment, reviewNoticeId }: Props) {
    const [noticeId, setNoticeId] = useState<string>();
    const [paymentOpen, setPaymentOpen] = useState(false);
    const paymentTrigger = useRef<HTMLButtonElement | null>(null);
    const notices = data.taxNotices.toSorted((a, b) => a.dueDate.localeCompare(b.dueDate));
    useEffect(() => {
        if (reviewNoticeId) document.getElementById(`tax-notice-${reviewNoticeId}`)?.focus();
    }, [reviewNoticeId]);

    const selectedNotice = data.taxNotices.find((notice) => notice.id === noticeId);
    const openPayment = (notice: TaxNotice, trigger: HTMLButtonElement) => {
        paymentTrigger.current = trigger;
        setNoticeId(notice.id);
        setPaymentOpen(true);
    };

    const restorePaymentFocus = () =>
        paymentTrigger.current?.isConnected
            ? paymentTrigger.current
            : document.getElementById(`tax-notice-${noticeId}`);

    return (
        <>
            <Card size='sm' variant='outline'>
                <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
                    <div className='flex min-w-0 flex-col gap-1'>
                        <CardTitle as='h2'>Tax payments</CardTitle>
                        <CardDescription>
                            Amounts and dates from all recorded notices, separate from income
                            withholding.
                        </CardDescription>
                    </div>
                    <AddTaxNotice data={data} onSave={onNotice} />
                </CardHeader>
                <CardContent>
                    {notices.length === 0 ? (
                        <Empty>
                            <EmptyHeader>
                                <EmptyTitle>No tax notices recorded</EmptyTitle>
                                <EmptyDescription>
                                    Withholding stays on income records. Add an official notice when
                                    a separate payment is due.
                                </EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                    ) : (
                        <ul className='divide-y'>
                            {notices.map((notice) => (
                                <TaxNoticeRow
                                    key={notice.id}
                                    data={data}
                                    notice={notice}
                                    onPayment={openPayment}
                                />
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
            {selectedNotice && (
                <TaxPaymentDialog
                    key={selectedNotice.id}
                    notice={selectedNotice}
                    data={data}
                    open={paymentOpen}
                    onOpenChange={setPaymentOpen}
                    onSave={onPayment}
                    finalFocus={restorePaymentFocus}
                />
            )}
        </>
    );
}
