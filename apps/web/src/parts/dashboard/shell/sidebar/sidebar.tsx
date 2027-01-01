import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Hub, Member } from '@dashboard/model';
import { type View, dashboardHref } from '@dashboard/routes';
import { useDashboardNavigation } from '@dashboard/navigation';

import { XIcon } from '@kivo/ui/icons/symbols';
import { Brand } from '@kivo/ui/internal/brand';
import { Button } from '@kivo/ui/primitive/button';
import { Sidebar, useSidebar, SidebarHeader } from '@kivo/ui/primitive/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@kivo/ui/primitive/tooltip';

import { SITE } from '@/const/site';

import { SpaceSwitcher } from './components/space-switcher';
import { SidebarContent } from './components/sidebar-content';
import { MobileNavigation } from './components/mobile-navigation';

interface Props {
    hub: Hub;
    view: View;
    familyName: string;
    account?: Member;
    children: ReactNode;
    onSpaceChange: () => void;
    onHelp: (trigger: HTMLButtonElement) => void;
    onSettings: (trigger: HTMLButtonElement) => void;
    onManageSpaces: (trigger: HTMLButtonElement) => void;
}

export function DashboardSidebar({ children, onManageSpaces, ...props }: Props) {
    const { open, isMobile, setOpenMobile } = useSidebar();
    const collapsed = !isMobile && !open;
    const closeSidebar = () => setOpenMobile(false);

    const { push } = useDashboardNavigation();
    const changeSpace = (hub: Hub) => {
        if (hub !== props.hub) {
            props.onSpaceChange();
            push(dashboardHref(hub, 'overview'));
        }
        closeSidebar();
    };

    return (
        <>
            <Sidebar
                variant='sidebar'
                collapsible='icon'
                className='top-8 h-[calc(100svh-2rem)] [&_[data-slot=sidebar-inner]]:px-1.5 group-data-[collapsible=icon]:[&_[data-slot=sidebar-inner]]:px-0'
            >
                <SidebarHeader className='shrink-0 gap-3 pt-4'>
                    <div className='flex min-h-10 flex-wrap items-center justify-between gap-2'>
                        <Tooltip disabled={!collapsed}>
                            <TooltipTrigger
                                render={<Link href='/' aria-label='Kivo home' />}
                                className='focus-visible:outline-ring flex min-h-10 max-w-full min-w-0 items-center overflow-hidden rounded-lg border border-transparent px-2'
                            >
                                <Brand
                                    name={SITE.wordmark}
                                    markSrc={SITE.brandMark}
                                    className='shrink-0 group-data-[collapsible=icon]:[&>span]:opacity-0 motion-safe:[&>span]:transition-opacity'
                                />
                            </TooltipTrigger>
                            <TooltipContent side='right'>Kivo home</TooltipContent>
                        </Tooltip>
                        <Button
                            size='icon-sm'
                            variant='ghost'
                            aria-label='Close'
                            className='ml-auto md:hidden'
                            onClick={closeSidebar}
                        >
                            <XIcon aria-hidden='true' />
                        </Button>
                    </div>
                    <div className='flex flex-col gap-1'>
                        <p className='text-muted-foreground truncate px-2 text-[0.6875rem] font-semibold tracking-widest uppercase group-data-[collapsible=icon]:invisible'>
                            Spaces
                        </p>
                        <SpaceSwitcher
                            hub={props.hub}
                            familyName={props.familyName}
                            onChange={changeSpace}
                            onManage={onManageSpaces}
                        />
                    </div>
                </SidebarHeader>
                <SidebarContent {...props} onClose={closeSidebar} />
                {children}
            </Sidebar>
            <MobileNavigation hub={props.hub} view={props.view} />
        </>
    );
}
