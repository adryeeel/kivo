import { Fragment, type ReactNode } from 'react';
import { dashboardHref } from '@dashboard/routes';
import { usePreviewShell } from '@dashboard/preview';
import { useDashboardNavigation } from '@dashboard/navigation';
import { usePreviewReminders } from '@dashboard/preview/reminders';
import { getDashboardNotifications } from '@dashboard/notifications';
import { usePreviewSpace, usePreviewPaymentReview } from '@dashboard/preview';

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
                className={
                    preview.notice
                        ? 'bg-primary/10 text-primary rounded-lg px-4 py-3 text-sm leading-6'
                        : 'sr-only'
                }
            >
                {preview.notice}
            </output>
            <Fragment key={preview.revision}>{children}</Fragment>
        </DashboardLayout>
    );
}
