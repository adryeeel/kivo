import type { View } from '@dashboard/routes';
import type { ReactNode, CSSProperties } from 'react';
import type { Hub, Member, DashboardData } from '@dashboard/finance';
import type { DashboardNotification } from '@dashboard/notifications';

import { PreviewBanner } from '@kivo/ui/internal/preview';
import { SidebarInset, SidebarProvider } from '@kivo/ui/primitive/sidebar';

import { DashboardHeader } from './header';
import { DashboardSignIn } from './sign-in';
import { DashboardSidebar } from './sidebar';
import { PreviewHelp } from './preview-help';
import { DashboardSettings } from './settings';
import { useDashboardLayout } from './use-dashboard-layout';

interface Props {
    hub: Hub;
    view: View;
    space: Pick<DashboardData, 'workspace' | 'members'>;
    familyName: string;
    account?: Member;
    notifications: DashboardNotification[];
    children: ReactNode;
    onSpaceChange: () => void;
    onReset: () => void;
}

export function DashboardLayout({
    hub,
    view,
    space,
    account,
    onReset,
    children,
    familyName,
    onSpaceChange,
    notifications,
}: Props) {
    return (
        <>
            <PreviewBanner subtle>Sample data only. Resets on reload.</PreviewBanner>
            <SidebarProvider
                className='min-h-[calc(100svh-2rem)] wrap-anywhere'
                style={
                    {
                        '--sidebar-width': '15rem',
                        '--sidebar-width-icon': '3.75rem',
                    } as CSSProperties
                }
            >
                <DashboardFrame
                    hub={hub}
                    view={view}
                    space={space}
                    familyName={familyName}
                    account={account}
                    notifications={notifications}
                    onReset={onReset}
                    onSpaceChange={onSpaceChange}
                >
                    {children}
                </DashboardFrame>
            </SidebarProvider>
        </>
    );
}

function DashboardFrame({
    hub,
    view,
    space,
    account,
    onReset,
    children,
    familyName,
    onSpaceChange,
    notifications,
}: Props) {
    const layout = useDashboardLayout();

    return (
        <>
            <a
                href='#dashboard-main'
                className='bg-background focus-visible:outline-ring sr-only fixed top-2 left-2 z-50 rounded-xl p-4 focus:not-sr-only'
            >
                Skip to content
            </a>
            <DashboardSidebar
                hub={hub}
                view={view}
                familyName={familyName}
                account={account}
                onSpaceChange={onSpaceChange}
                onSettings={layout.openSettings}
                onManageSpaces={layout.openManageSpaces}
                onHelp={layout.openHelp}
            >
                <DashboardSettings
                    data={space}
                    open={layout.panelOpen && layout.panel === 'settings'}
                    onOpenChange={layout.setPanelOpen}
                    finalFocus={layout.finalFocus}
                />
                <DashboardSignIn
                    open={layout.panelOpen && layout.panel === 'spaces'}
                    anchor={layout.panelTrigger}
                    onOpenChange={layout.setPanelOpen}
                    finalFocus={layout.finalFocus}
                />
                <PreviewHelp
                    open={layout.panelOpen && layout.panel === 'help'}
                    onOpenChange={layout.setPanelOpen}
                    onReset={onReset}
                    finalFocus={layout.finalFocus}
                />
            </DashboardSidebar>
            <SidebarInset
                id='dashboard-main'
                className='min-w-0 overflow-hidden md:rounded-xl md:border md:shadow-none md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-0'
            >
                <DashboardHeader
                    data={space}
                    hub={hub}
                    view={view}
                    notifications={notifications}
                    sidebarTrigger={layout.sidebarTrigger}
                />
                <div
                    key={`${hub}/${view}`}
                    className='bg-background min-h-[calc(100svh-5.5rem)] px-4 pt-8 pb-28 sm:px-6 md:min-h-0 md:flex-1 md:pb-8 xl:px-8'
                >
                    <div className='flex min-w-0 flex-col gap-6'>{children}</div>
                </div>
            </SidebarInset>
        </>
    );
}
