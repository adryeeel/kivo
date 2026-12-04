import { useState } from 'react';
import type { PaymentReview } from '@dashboard/routes';
import { getDebtSummary } from '@dashboard/debts/summary';
import { useDashboardNavigation } from '@dashboard/navigation';
import { getMonthlyTaxNotices } from '@dashboard/income/helpers/income';
import { usePreviewSpace, usePreviewPaymentReview } from '@dashboard/preview';

export function usePreviewReminders() {
    const { hub, href, push, month } = useDashboardNavigation();
    const { data } = usePreviewSpace(hub);
    const preview = usePreviewPaymentReview();
    const [currentMonth] = useState(() => new Date().toISOString().slice(0, 7));
    return {
        debt: hub === 'personal' ? getDebtSummary(data, currentMonth) : undefined,
        taxes:
            hub === 'personal'
                ? getMonthlyTaxNotices(data.taxNotices, month, data.asOf)
                : undefined,
        reviewPayment: (review: PaymentReview) => {
            preview?.setPaymentReview(review);
            push(href(review.view, { hub: 'personal' }));
        },
    };
}
