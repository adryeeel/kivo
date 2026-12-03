import { Fragment, type ReactNode } from 'react';

import { dashboardHref } from '../routes';
import { usePreviewShell } from '../preview/provider';
import { useDashboardNavigation } from '../navigation';

import { DashboardLayout } from './layout';

export function DashboardFrame({ children }: { children: ReactNode }) {
    const { hub, view, replace } = useDashboardNavigation();
    const preview = usePreviewShell(hub);

    return (
        <DashboardLayout
            hub={hub}
            view={view}
            space={preview.space}
            account={preview.account}
            familyName={preview.familyName}
            onSpaceChange={preview.clearNotice}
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
