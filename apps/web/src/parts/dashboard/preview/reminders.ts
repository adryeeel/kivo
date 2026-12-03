import { useState } from 'react';
import type { PaymentReview } from '@dashboard/routes';
import { useDashboardNavigation } from '@dashboard/navigation';
import { getMonthlyTaxNotices } from '@dashboard/income/helpers/income';
import { usePreviewSpace, usePreviewPaymentReview } from '@dashboard/preview';
import { getDebtOverview } from '@dashboard/overview/helpers/get-debt-overview';

export function usePreviewReminders() {
    const { hub, href, push, month } = useDashboardNavigation();
    const { data } = usePreviewSpace(hub);
    const preview = usePreviewPaymentReview();
    const [currentMonth] = useState(() => new Date().toISOString().slice(0, 7));
    return {
        debt: hub === 'personal' ? getDebtOverview(data, currentMonth) : undefined,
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
