import type { RefObject } from 'react';
import type { View } from '@dashboard/routes';
import { navigationByHub } from '@dashboard/routes';
import type { Hub, DashboardData } from '@dashboard/finance';

import { Separator } from '@kivo/ui/primitive/separator';
import { useSidebar, SidebarTrigger } from '@kivo/ui/primitive/sidebar';
import { LockKeyholeIcon, ChevronRightIcon } from '@kivo/ui/icons/symbols';
import { Avatar, AvatarImage, AvatarGroup, AvatarFallback } from '@kivo/ui/primitive/avatar';

interface Props {
    hub: Hub;
    view: View;
    data: Pick<DashboardData, 'workspace' | 'members'>;
    sidebarTrigger: RefObject<HTMLButtonElement | null>;
}

export function DashboardHeader({ hub, data, view, sidebarTrigger }: Props) {
    const isPersonal = hub === 'personal';
    const { open, isMobile, openMobile } = useSidebar();

    return (
        <header
            role='banner'
            className='bg-background flex min-h-14 min-w-0 flex-wrap items-center justify-between gap-3 border-b px-4 py-2 [@media(pointer:coarse)]:min-h-16'
        >
            <div className='flex min-w-0 items-center gap-2'>
                <SidebarTrigger
                    ref={sidebarTrigger}
                    className='-ml-1'
                    aria-label={
                        isMobile ? 'Open sidebar' : open ? 'Collapse sidebar' : 'Expand sidebar'
                    }
                    aria-haspopup={isMobile ? 'dialog' : undefined}
                    aria-expanded={isMobile ? openMobile : open}
                />
                <Separator orientation='vertical' className='mx-1 h-4 data-vertical:self-center' />
                <div className='flex min-w-0 flex-wrap items-center gap-2.5'>
                    <span className='text-muted-foreground text-sm'>
                        {isPersonal ? 'Personal' : 'Family'}
                    </span>
                    <ChevronRightIcon
                        className='text-muted-foreground hidden size-3.5 sm:block'
                        aria-hidden='true'
                    />
                    <span className='hidden text-sm font-medium sm:inline'>
                        {navigationByHub[hub].find((item) => item.id === view)?.label}
                    </span>
                </div>
            </div>
            <div className='flex items-center gap-3'>
                <span className='text-muted-foreground hidden items-center gap-1.5 text-sm sm:inline-flex'>
                    {isPersonal && <LockKeyholeIcon className='size-3.5' aria-hidden='true' />}
                    {isPersonal ? 'Only you' : 'Shared with your family'}
                </span>
                {!isPersonal && (
                    <AvatarGroup className='hidden sm:flex'>
                        {data.members.map((member) => (
                            <Avatar key={member.id} size='sm'>
                                <AvatarImage src={member.avatar} alt={member.name} />
                                <AvatarFallback>{member.name.slice(0, 1)}</AvatarFallback>
                            </Avatar>
                        ))}
                    </AvatarGroup>
                )}
            </div>
        </header>
    );
}
