import type { ReactNode, CSSProperties } from 'react';

import { SidebarInset, SidebarProvider } from '@kivo/ui/primitive/sidebar';

import { PreviewBanner } from '@/components/preview-banner';

import { DashboardHeader } from '../header';
import { DashboardSignIn } from '../sign-in';
import { DashboardSidebar } from '../sidebar';
import { PreviewHelp } from '../preview-help';
import { DashboardSettings } from '../settings';
import type { View } from '../../const/navigation';
import type { Hub, DashboardSnapshot } from '../../helpers/finance';
import type { DashboardNotification } from '../../helpers/dashboard-notifications';

import { useDashboardLayout } from './hooks/use-dashboard-layout';

interface Props {
    hub: Hub;
    view: View;
    spaces: DashboardSnapshot;
    notifications: DashboardNotification[];
    children: ReactNode;
    onNavigate: (hub: Hub, view: View) => void;
    onReset: () => void;
}

export function DashboardLayout({
    hub,
    view,
    spaces,
    onReset,
    children,
    onNavigate,
    notifications,
}: Props) {
    return (
        <>
            <PreviewBanner subtle />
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
                    spaces={spaces}
                    notifications={notifications}
                    onReset={onReset}
                    onNavigate={onNavigate}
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
    spaces,
    onReset,
    children,
    onNavigate,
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
                spaces={spaces}
                onNavigate={onNavigate}
                onSettings={layout.openSettings}
                onManageSpaces={layout.openManageSpaces}
                onHelp={layout.openHelp}
            >
                <DashboardSettings
                    data={spaces[hub]}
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
                    data={spaces[hub]}
                    hub={hub}
                    view={view}
                    notifications={notifications}
                    sidebarTrigger={layout.sidebarTrigger}
                />
                <div
                    key={hub}
                    className='bg-background min-h-[calc(100svh-5.5rem)] px-4 pt-8 pb-28 sm:px-6 md:min-h-0 md:flex-1 md:pb-8 xl:px-8'
                >
                    <div className='flex min-w-0 flex-col gap-6'>{children}</div>
                </div>
            </SidebarInset>
        </>
    );
}
