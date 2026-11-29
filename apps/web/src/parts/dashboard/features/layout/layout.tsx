import type { ReactNode } from 'react';

import { cn } from '@kivo/ui/lib/utils';

import { PreviewBanner } from '@/components/preview-banner';

import { DashboardHeader } from '../header';
import { DashboardSignIn } from '../sign-in';
import { DashboardSidebar } from '../sidebar';
import { PreviewHelp } from '../preview-help';
import { DashboardSettings } from '../settings';
import type { View } from '../../const/navigation';
import type { Hub, DashboardSnapshot } from '../../helpers/finance';

import { useDashboardLayout } from './hooks/use-dashboard-layout';

interface Props {
    hub: Hub;
    view: View;
    spaces: DashboardSnapshot;
    children: ReactNode;
    onNavigate: (hub: Hub, view: View) => void;
    onReset: () => void;
}

export function DashboardLayout({ hub, view, spaces, onReset, children, onNavigate }: Props) {
    const layout = useDashboardLayout();

    return (
        <>
            <PreviewBanner subtle />
            <div
                className={cn(
                    'bg-sidebar min-h-[calc(100svh-2rem)] wrap-anywhere lg:grid lg:gap-2 lg:p-2',
                    layout.desktopExpanded
                        ? 'lg:grid-cols-[15rem_minmax(0,1fr)]'
                        : 'lg:grid-cols-[minmax(0,1fr)]',
                )}
            >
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
                    open={layout.sidebarOpen}
                    onOpenChange={layout.setSidebarOpen}
                    expanded={layout.desktopExpanded}
                    finalFocus={layout.sidebarTrigger}
                    onClose={layout.closeSidebar}
                    onNavigate={onNavigate}
                    onSettings={layout.openSettings}
                    onAccount={layout.openAccount}
                    onHelp={layout.openHelp}
                />
                <div className='bg-background min-w-0 lg:flex lg:flex-col lg:overflow-clip lg:rounded-xl lg:border'>
                    <DashboardHeader
                        data={spaces[hub]}
                        hub={hub}
                        view={view}
                        sidebarTrigger={layout.sidebarTrigger}
                        onOpenSidebar={layout.openSidebar}
                        expanded={layout.desktopExpanded}
                        onToggleSidebar={layout.toggleDesktop}
                    />
                    <main
                        key={hub}
                        id='dashboard-main'
                        className='bg-background min-h-[calc(100svh-5.5rem)] px-4 pt-8 pb-28 sm:px-6 lg:min-h-0 lg:flex-1 lg:pb-8 xl:px-8'
                    >
                        <div className='flex min-w-0 flex-col gap-6'>{children}</div>
                    </main>
                </div>
                <DashboardSettings
                    data={spaces[hub]}
                    open={layout.panelOpen && layout.panel === 'settings'}
                    onOpenChange={layout.setPanelOpen}
                    finalFocus={layout.finalFocus}
                />
                <DashboardSignIn
                    open={layout.panelOpen && layout.panel === 'sign-in'}
                    onOpenChange={layout.setPanelOpen}
                    finalFocus={layout.finalFocus}
                />
                <PreviewHelp
                    open={layout.panelOpen && layout.panel === 'help'}
                    onOpenChange={layout.setPanelOpen}
                    onReset={onReset}
                    finalFocus={layout.finalFocus}
                />
            </div>
        </>
    );
}
