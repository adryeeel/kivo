import type { RefObject } from 'react';
import type { View } from '@dashboard/routes';
import { destination } from '@dashboard/routes';
import type { Hub, DashboardData } from '@dashboard/model';
import { NotificationBell } from '@dashboard/notifications';
import type { DashboardNotification } from '@dashboard/notifications';

import { Separator } from '@kivo/ui/primitive/separator';
import { useSidebar, SidebarTrigger } from '@kivo/ui/primitive/sidebar';
import { LockKeyholeIcon, ChevronRightIcon } from '@kivo/ui/icons/symbols';
import { Avatar, AvatarImage, AvatarGroup, AvatarFallback } from '@kivo/ui/primitive/avatar';

import { SpaceSearch } from './space-search';

interface Props {
    hub: Hub;
    view: View;
    data: Pick<DashboardData, 'workspace' | 'members'>;
    notifications: DashboardNotification[];
    sidebarTrigger: RefObject<HTMLButtonElement | null>;
}

export function DashboardHeader({ hub, data, view, notifications, sidebarTrigger }: Props) {
    const isPersonal = hub === 'personal';
    const { open, isMobile, openMobile } = useSidebar();

    return (
        <header
            role='banner'
            className='bg-card flex min-h-14 min-w-0 flex-wrap items-center justify-between gap-3 border-b px-4 py-2 sm:min-h-16 sm:px-6 xl:px-8 [@media(pointer:coarse)]:min-h-16'
        >
            <div className='flex min-w-0 flex-1 basis-40 items-center gap-2 sm:flex-initial'>
                <SidebarTrigger
                    ref={sidebarTrigger}
                    className='-ml-1 shrink-0'
                    aria-label={
                        isMobile ? 'Open sidebar' : open ? 'Collapse sidebar' : 'Expand sidebar'
                    }
                    aria-haspopup={isMobile ? 'dialog' : undefined}
                    aria-expanded={isMobile ? openMobile : open}
                />
                <Separator
                    orientation='vertical'
                    className='mx-1 hidden h-4 data-vertical:self-center sm:block'
                />
                <nav aria-label='Breadcrumb' className='min-w-0 flex-1'>
                    <ol className='flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm sm:gap-x-2.5'>
                        <li className='text-muted-foreground shrink-0'>
                            {isPersonal ? 'Personal' : 'Family'}
                        </li>
                        <li
                            className='flex max-w-full items-center gap-1.5 font-medium sm:gap-2.5'
                            aria-current='page'
                        >
                            <ChevronRightIcon
                                className='text-muted-foreground size-3.5 shrink-0'
                                aria-hidden='true'
                            />
                            <span className='min-w-0 wrap-break-word'>
                                {destination(view).label}
                            </span>
                        </li>
                    </ol>
                </nav>
            </div>
            <div className='ml-auto flex shrink-0 items-center gap-1 sm:gap-3'>
                <div className='hidden items-center gap-3 lg:flex'>
                    <span className='text-muted-foreground inline-flex items-center gap-1.5 text-sm'>
                        {isPersonal && <LockKeyholeIcon className='size-3.5' aria-hidden='true' />}
                        {isPersonal ? 'Only you' : 'Shared with your family'}
                    </span>
                    {!isPersonal && (
                        <AvatarGroup>
                            {data.members.map((member) => (
                                <Avatar key={member.id} size='sm'>
                                    <AvatarImage src={member.avatar} alt={member.name} />
                                    <AvatarFallback>{member.name.slice(0, 1)}</AvatarFallback>
                                </Avatar>
                            ))}
                        </AvatarGroup>
                    )}
                </div>
                <SpaceSearch key={hub} hub={hub} />
                <NotificationBell key={hub + '-notifications'} items={notifications} />
            </div>
        </header>
    );
}
