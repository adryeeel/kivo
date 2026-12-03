import Link from 'next/link';

import { Separator } from '@kivo/ui/primitive/separator';
import { buttonVariants } from '@kivo/ui/primitive/button';
import { SidebarMenuButton } from '@kivo/ui/primitive/sidebar';
import { ArrowRightIcon, EllipsisVerticalIcon } from '@kivo/ui/icons/symbols';
import { Avatar, AvatarImage, AvatarFallback } from '@kivo/ui/primitive/avatar';
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuContent,
} from '@kivo/ui/primitive/dropdown-menu';

import type { Member } from '@/parts/dashboard/helpers/finance';

interface Props {
    member: Member;
}

export function AccountMenu({ member }: Props) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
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
                <div className='flex flex-col gap-2 p-2'>
                    <p className='text-muted-foreground text-xs leading-relaxed'>
                        Sign in to manage your account.
                    </p>
                    <DropdownMenuItem
                        render={<Link href='/login' />}
                        className={buttonVariants({
                            className:
                                'min-h-9 w-full cursor-pointer justify-between whitespace-normal data-highlighted:bg-primary/85 data-highlighted:text-primary-foreground',
                        })}
                    >
                        Sign in
                        <ArrowRightIcon aria-hidden='true' />
                    </DropdownMenuItem>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
