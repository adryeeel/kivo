import Link from 'next/link';
import type { RefObject } from 'react';

import { XIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';
import { Sheet, SheetClose, SheetTitle, SheetContent } from '@kivo/ui/primitive/sheet';

import { Brand } from '@/components/brand';

import type { View } from '../../const/navigation';
import type { Hub, DashboardSnapshot } from '../../helpers/finance';

import { SidebarContent } from './components/sidebar-content';
import { MobileNavigation } from './components/mobile-navigation';

interface Props {
    hub: Hub;
    view: View;
    spaces: DashboardSnapshot;
    open: boolean;
    expanded: boolean;
    onOpenChange: (open: boolean) => void;
    onNavigate: (hub: Hub, view: View) => void;
    onHelp: (trigger: HTMLButtonElement) => void;
    onSettings: (trigger: HTMLButtonElement) => void;
    onAccount: (trigger: HTMLButtonElement) => void;
    onClose: () => void;
    finalFocus: RefObject<HTMLButtonElement | null>;
}

export function DashboardSidebar(props: Props) {
    return (
        <>
            {props.expanded && (
                <aside
                    id='desktop-sidebar'
                    className='bg-sidebar sticky top-2 hidden h-[calc(100svh-3rem)] min-h-96 flex-col gap-4 px-2 pt-2 pb-3 lg:flex'
                >
                    <Link
                        href='/'
                        aria-label='Kivo home'
                        className='flex min-h-10 shrink-0 items-center border border-transparent px-2'
                    >
                        <Brand className='grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3' />
                    </Link>
                    <SidebarContent {...props} />
                </aside>
            )}
            <Sheet open={props.open} onOpenChange={props.onOpenChange}>
                <SheetContent
                    id='mobile-sidebar'
                    side='left'
                    finalFocus={props.finalFocus}
                    showCloseButton={false}
                    className='bg-sidebar gap-4 px-2 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] data-[side=left]:w-[min(20rem,calc(100%-1rem))]'
                >
                    <div className='flex min-h-10 shrink-0 items-center justify-between gap-2'>
                        <SheetTitle className='sr-only'>Dashboard navigation</SheetTitle>
                        <Link
                            href='/'
                            aria-label='Kivo home'
                            className='flex min-w-0 items-center border border-transparent px-2'
                        >
                            <Brand className='grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3' />
                        </Link>
                        <SheetClose
                            render={<Button size='icon-sm' variant='ghost' aria-label='Close' />}
                        >
                            <XIcon aria-hidden='true' />
                        </SheetClose>
                    </div>
                    <SidebarContent {...props} />
                </SheetContent>
            </Sheet>
            <MobileNavigation hub={props.hub} view={props.view} onNavigate={props.onNavigate} />
        </>
    );
}
