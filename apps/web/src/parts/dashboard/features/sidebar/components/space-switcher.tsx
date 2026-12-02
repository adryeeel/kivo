import { useRef } from 'react';

import { cn } from '@kivo/ui/lib/utils';
import { Separator } from '@kivo/ui/primitive/separator';
import { useSidebar, SidebarMenuButton } from '@kivo/ui/primitive/sidebar';
import { PlusIcon, UsersIcon, LockKeyholeIcon, ChevronsUpDownIcon } from '@kivo/ui/icons/symbols';
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuRadioItem,
    DropdownMenuRadioGroup,
} from '@kivo/ui/primitive/dropdown-menu';

import type { Hub, DashboardSnapshot } from '../../../helpers/finance';

interface Props {
    hub: Hub;
    spaces: DashboardSnapshot;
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

export function SpaceSwitcher({ hub, spaces, onChange, onManage }: Props) {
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
    const changeSpace = (value: string) => {
        if (value === 'family' || value === 'personal') onChange(value);
    };

    return (
        <DropdownMenu onOpenChange={changeOpen}>
            <DropdownMenuTrigger
                ref={trigger}
                aria-label={`Switch space: ${current.label}`}
                render={
                    <SidebarMenuButton
                        tooltip={`Switch space: ${current.label}`}
                        className='bg-card data-popup-open:bg-card hover:border-primary/40 hover:bg-card h-auto min-h-14 gap-2 rounded-xl border p-2 shadow-xs transition-colors group-data-[collapsible=icon]:w-full! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:px-0! group-data-[collapsible=icon]:shadow-none'
                    />
                }
            >
                <SpaceIcon id={current.id} Icon={current.icon} />
                <span className='flex min-w-0 flex-1 flex-col gap-0.5 group-data-[collapsible=icon]:hidden'>
                    <span className='font-heading text-sm font-semibold'>{current.label}</span>
                    <span className='text-muted-foreground text-xs leading-tight'>
                        {hub === 'personal' ? 'Only you' : spaces.family.workspace.name}
                    </span>
                </span>
                <ChevronsUpDownIcon
                    aria-hidden='true'
                    className='text-muted-foreground group-data-[collapsible=icon]:hidden'
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className='w-64 p-1.5'
                side={collapsed ? 'right' : 'top'}
                align={collapsed ? 'end' : 'start'}
                sideOffset={8}
                finalFocus={() => !openingDialog.current}
            >
                <p className='text-muted-foreground px-2.5 pt-1.5 pb-2 text-xs font-medium'>
                    Switch space
                </p>
                <DropdownMenuRadioGroup
                    aria-label='Your spaces'
                    value={hub}
                    onValueChange={changeSpace}
                    className='flex flex-col gap-1'
                >
                    {options.map(({ id, label, icon: Icon, description }) => (
                        <DropdownMenuRadioItem
                            key={id}
                            value={id}
                            aria-label={label}
                            closeOnClick
                            className='data-checked:bg-primary/8 data-checked:text-primary data-highlighted:ring-primary/30 items-center gap-2.5 px-2.5 py-2 pr-8 data-highlighted:ring-1'
                        >
                            <SpaceIcon id={id} Icon={Icon} />
                            <span className='flex min-w-0 flex-1 flex-col items-start gap-0.5'>
                                <span className='font-heading font-semibold'>{label}</span>
                                <span className='text-muted-foreground text-xs leading-tight'>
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
    );
}

function SpaceIcon({ id, Icon }: { id: Hub; Icon: typeof UsersIcon }) {
    return (
        <span
            className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-lg',
                id === 'family' ? 'bg-primary/12 text-primary' : 'bg-chart-2/12 text-chart-2',
            )}
        >
            <Icon className='size-4' aria-hidden='true' />
        </span>
    );
}
