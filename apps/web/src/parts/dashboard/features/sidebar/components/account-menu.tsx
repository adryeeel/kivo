import { useRef } from 'react';

import { Separator } from '@kivo/ui/primitive/separator';
import { SidebarMenuButton } from '@kivo/ui/primitive/sidebar';
import { UserRoundIcon, EllipsisVerticalIcon } from '@kivo/ui/icons/symbols';
import { Avatar, AvatarImage, AvatarFallback } from '@kivo/ui/primitive/avatar';
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuGroup,
    DropdownMenuTrigger,
    DropdownMenuContent,
} from '@kivo/ui/primitive/dropdown-menu';

import type { Member } from '../../../helpers/finance';

interface Props {
    member: Member;
    onOpen: (trigger: HTMLButtonElement) => void;
}

export function AccountMenu({ member, onOpen }: Props) {
    const trigger = useRef<HTMLButtonElement>(null);
    const openingDialog = useRef(false);
    const changeOpen = (open: boolean) => {
        if (open) openingDialog.current = false;
    };
    const finalFocus = () => !openingDialog.current;
    const openAccount = () => {
        if (!trigger.current) return;
        openingDialog.current = true;
        onOpen(trigger.current);
    };

    return (
        <DropdownMenu onOpenChange={changeOpen}>
            <DropdownMenuTrigger
                ref={trigger}
                aria-label={`Account menu for ${member.name}`}
                render={
                    <SidebarMenuButton
                        tooltip={`Account menu for ${member.name}`}
                        className='h-auto min-h-10 border border-transparent p-2 transition-none group-data-[collapsible=icon]:w-full! md:min-h-14'
                    />
                }
            >
                <span className='flex size-7 shrink-0 items-center justify-center'>
                    <Avatar>
                        <AvatarImage src={member.avatar} alt='' />
                        <AvatarFallback>{member.name.slice(0, 1)}</AvatarFallback>
                    </Avatar>
                </span>
                <span className='flex min-w-0 flex-1 flex-col gap-0.5 group-data-[collapsible=icon]:opacity-0 motion-safe:transition-opacity md:[&>span]:truncate'>
                    <span className='text-sm font-medium'>{member.name}</span>
                    <span className='text-muted-foreground text-xs font-normal'>
                        Sample account
                    </span>
                </span>
                <EllipsisVerticalIcon
                    aria-hidden='true'
                    className='group-data-[collapsible=icon]:opacity-0 motion-safe:transition-opacity'
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                side='right'
                collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'start' }}
                align='end'
                sideOffset={8}
                className='w-64'
                finalFocus={finalFocus}
            >
                <div className='flex items-center gap-3 px-3 py-2'>
                    <Avatar>
                        <AvatarImage src={member.avatar} alt='' />
                        <AvatarFallback>{member.name.slice(0, 1)}</AvatarFallback>
                    </Avatar>
                    <div className='flex min-w-0 flex-col'>
                        <p className='font-medium'>{member.name}</p>
                        <p className='text-muted-foreground text-xs'>Sample account</p>
                    </div>
                </div>
                <Separator className='my-1' />
                <DropdownMenuGroup>
                    <DropdownMenuItem onClick={openAccount}>
                        <UserRoundIcon aria-hidden='true' />
                        Account
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
