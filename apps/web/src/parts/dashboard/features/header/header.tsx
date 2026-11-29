import type { RefObject } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import { Separator } from '@kivo/ui/primitive/separator';
import { PanelLeftIcon, LockKeyholeIcon, ChevronRightIcon } from '@kivo/ui/icons/symbols';
import { Avatar, AvatarImage, AvatarGroup, AvatarFallback } from '@kivo/ui/primitive/avatar';

import type { View } from '../../const/navigation';
import { navigation } from '../../const/navigation';
import type { Hub, DashboardData } from '../../helpers/finance';

interface Props {
    hub: Hub;
    view: View;
    data: DashboardData;
    sidebarTrigger: RefObject<HTMLButtonElement | null>;
    onOpenSidebar: () => void;
    expanded: boolean;
    onToggleSidebar: () => void;
}

export function DashboardHeader({
    hub,
    data,
    view,
    expanded,
    onOpenSidebar,
    sidebarTrigger,
    onToggleSidebar,
}: Props) {
    const isPersonal = hub === 'personal';

    return (
        <header className='bg-background flex min-h-14 min-w-0 flex-wrap items-center justify-between gap-3 border-b px-4 py-2 [@media(pointer:coarse)]:min-h-16'>
            <div className='flex min-w-0 items-center gap-2'>
                <Button
                    size='icon-sm'
                    variant='ghost'
                    aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
                    aria-controls='desktop-sidebar'
                    aria-expanded={expanded}
                    onClick={onToggleSidebar}
                    className='-ml-1 hidden lg:inline-flex'
                >
                    <PanelLeftIcon aria-hidden='true' />
                </Button>
                <Button
                    size='icon-sm'
                    variant='ghost'
                    aria-label='Open sidebar'
                    aria-haspopup='dialog'
                    aria-controls='mobile-sidebar'
                    onClick={onOpenSidebar}
                    ref={sidebarTrigger}
                    className='-ml-1 lg:hidden'
                >
                    <PanelLeftIcon aria-hidden='true' />
                </Button>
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
                        {navigation.find((item) => item.id === view)?.label}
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
