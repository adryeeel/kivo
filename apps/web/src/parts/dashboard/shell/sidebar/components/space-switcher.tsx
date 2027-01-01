import { useRef } from 'react';
import type { Hub } from '@dashboard/model';

import { Separator } from '@kivo/ui/primitive/separator';
import { useSidebar, SidebarMenuButton } from '@kivo/ui/primitive/sidebar';
import { PlusIcon, UsersIcon, LockKeyholeIcon, ChevronDownIcon } from '@kivo/ui/icons/symbols';
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuRadioItem,
    DropdownMenuRadioGroup,
} from '@kivo/ui/primitive/dropdown-menu';

interface Props {
    hub: Hub;
    familyName: string;
    onChange: (hub: Hub) => void;
    onManage: (trigger: HTMLButtonElement) => void;
}

const options = [
    { id: 'family', label: 'Family', icon: UsersIcon, description: 'Shared expenses & goals' },
    {
        id: 'personal',
        label: 'Personal',
        icon: LockKeyholeIcon,
        description: 'Private finances, only you',
    },
] as const;

export function SpaceSwitcher({ hub, onChange, onManage, familyName }: Props) {
    const trigger = useRef<HTMLButtonElement>(null);
    const openingDialog = useRef(false);
    const changeOpen = (open: boolean) => {
        if (open) openingDialog.current = false;
    };
    const manageSpaces = () => {
        if (!trigger.current) return;
        openingDialog.current = true;
        onManage(trigger.current);
    };

    const { open, isMobile } = useSidebar();
    const collapsed = !isMobile && !open;
    const current = hub === 'personal' ? options[1] : options[0];

    const other = hub === 'personal' ? options[0] : options[1];
    const row =
        'min-h-11 h-auto border border-transparent gap-2 px-2 py-0 group-data-[collapsible=icon]:w-full! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0!';
    const chooseOther = () => {
        onChange(other.id);
        if (!isMobile) trigger.current?.focus();
    };

    return (
        <div className='flex flex-col gap-0.5'>
            <DropdownMenu onOpenChange={changeOpen}>
                <DropdownMenuTrigger
                    ref={trigger}
                    aria-label={`Switch space: ${current.label}`}
                    render={
                        <SidebarMenuButton
                            tooltip={`Switch space: ${current.label}`}
                            aria-current='true'
                            className={
                                row +
                                ' text-primary hover:text-primary font-semibold' +
                                (hub === 'personal' ? ' order-last' : '')
                            }
                        />
                    }
                >
                    <SpaceIcon Icon={current.icon} />
                    <span className='flex min-w-0 flex-1 flex-col gap-0.5 group-data-[collapsible=icon]:hidden'>
                        <span className='font-heading text-sm font-semibold'>{current.label}</span>
                        <span className='text-muted-foreground text-xs leading-tight'>
                            {hub === 'personal' ? 'Only you' : familyName}
                        </span>
                    </span>
                    <ChevronDownIcon
                        aria-hidden='true'
                        className='text-muted-foreground group-data-[collapsible=icon]:hidden'
                    />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    className='w-64 p-1.5'
                    side={collapsed ? 'right' : 'bottom'}
                    sideOffset={8}
                    finalFocus={() => !openingDialog.current}
                >
                    <p className='text-muted-foreground px-2.5 pt-1.5 pb-2 text-xs font-medium'>
                        Switch space
                    </p>
                    <DropdownMenuRadioGroup
                        aria-label='Your spaces'
                        value={hub}
                        className='flex flex-col gap-1'
                    >
                        {options.map(({ id, label, icon: Icon, description }) => (
                            <DropdownMenuRadioItem
                                key={id}
                                value={id}
                                aria-label={label}
                                closeOnClick
                                onClick={() => onChange(id)}
                                className='group/space data-checked:text-primary data-highlighted:ring-primary/30 data-checked:data-highlighted:text-primary items-center gap-2.5 px-2.5 py-2 pr-8 data-highlighted:ring-1'
                            >
                                <SpaceIcon Icon={Icon} />
                                <span className='flex min-w-0 flex-1 flex-col items-start gap-0.5'>
                                    <span className='font-heading font-semibold'>{label}</span>
                                    <span className='text-muted-foreground group-data-checked/space:text-primary text-xs leading-tight'>
                                        {description}
                                    </span>
                                </span>
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                    <Separator className='my-1' />
                    <DropdownMenuItem onClick={manageSpaces}>
                        <PlusIcon aria-hidden='true' />
                        Manage or create spaces
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <SidebarMenuButton
                tooltip={other.label}
                aria-label={'Open ' + other.label + ' space'}
                onClick={chooseOther}
                className={row + ' text-muted-foreground'}
            >
                <SpaceIcon Icon={other.icon} />
                <span className='flex min-w-0 flex-1 flex-col gap-0.5 group-data-[collapsible=icon]:hidden'>
                    <span className='font-heading text-sm font-medium'>{other.label}</span>
                    <span className='text-xs leading-tight font-normal'>
                        {other.id === 'family' ? familyName : 'Only you'}
                    </span>
                </span>
            </SidebarMenuButton>
        </div>
    );
}

function SpaceIcon({ Icon }: { Icon: typeof UsersIcon }) {
    return (
        <span className='flex size-7 shrink-0 items-center justify-center rounded-lg'>
            <Icon className='size-[1.125rem]' aria-hidden='true' />
        </span>
    );
}
