import { Fragment, type ReactNode } from 'react';
import { dashboardHref } from '@dashboard/routes';
import { usePreviewShell } from '@dashboard/preview';
import { useDashboardNavigation } from '@dashboard/navigation';
import { usePreviewReminders } from '@dashboard/preview/reminders';
import { usePreviewSpace, usePreviewPaymentReview } from '@dashboard/preview';
import { getDashboardNotifications } from '@dashboard/helpers/dashboard-notifications';

import { DashboardLayout } from './layout';

export function DashboardFrame({ children }: { children: ReactNode }) {
    const { hub, view, href, push, month, replace } = useDashboardNavigation();
    const preview = usePreviewShell(hub);
    const payment = usePreviewPaymentReview();
    const { data } = usePreviewSpace(hub);
    const reminders = usePreviewReminders();
    const notifications = getDashboardNotifications({
        data,
        month,
        ...reminders,
        navigate: (next) => push(href(next)),
    });

    return (
        <DashboardLayout
            hub={hub}
            view={view}
            space={preview.space}
            account={preview.account}
            familyName={preview.familyName}
            notifications={notifications}
            onSpaceChange={() => {
                preview.clearNotice();
                payment?.setPaymentReview();
            }}
            onReset={() => {
                preview.reset();
                replace(dashboardHref(hub, view));
            }}
        >
            <output
                aria-live='polite'
                className={preview.notice ? 'text-primary text-sm leading-6' : 'sr-only'}
            >
                {preview.notice}
            </output>
            <Fragment key={preview.revision}>{children}</Fragment>
        </DashboardLayout>
    );
}
