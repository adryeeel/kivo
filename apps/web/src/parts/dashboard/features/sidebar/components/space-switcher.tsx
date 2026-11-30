import { SidebarMenuButton } from '@kivo/ui/primitive/sidebar';
import { UsersIcon, LockKeyholeIcon, ChevronsUpDownIcon } from '@kivo/ui/icons/symbols';
import {
    DropdownMenu,
    DropdownMenuGroup,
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
}

export function SpaceSwitcher({ hub, spaces, onChange }: Props) {
    const isPersonal = hub === 'personal';
    const Icon = isPersonal ? LockKeyholeIcon : UsersIcon;
    const name = isPersonal ? 'Personal' : 'Family';

    const changeSpace = (value: string) => {
        if (value === 'family' || value === 'personal') onChange(value);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`Switch space: ${name}`}
                render={
                    <SidebarMenuButton
                        tooltip={`Switch space: ${name}`}
                        className='h-auto min-h-10 border border-transparent p-2 transition-none group-data-[collapsible=icon]:w-full! md:min-h-14'
                    />
                }
            >
                <span className='bg-sidebar-accent flex size-7 shrink-0 items-center justify-center rounded-lg'>
                    <Icon aria-hidden='true' />
                </span>
                <span className='flex min-w-0 flex-1 flex-col gap-0.5 group-data-[collapsible=icon]:opacity-0 motion-safe:transition-opacity md:[&>span]:truncate'>
                    <span className='text-sm font-medium'>{name}</span>
                    <span className='text-muted-foreground text-xs font-normal'>
                        {isPersonal ? 'Only you' : spaces.family.workspace.name}
                    </span>
                </span>
                <ChevronsUpDownIcon
                    aria-hidden='true'
                    className='group-data-[collapsible=icon]:opacity-0 motion-safe:transition-opacity'
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent className='w-64' sideOffset={8}>
                <DropdownMenuGroup>
                    <DropdownMenuRadioGroup
                        aria-label='Your spaces'
                        value={hub}
                        onValueChange={changeSpace}
                    >
                        <DropdownMenuRadioItem value='family' aria-label='Family' closeOnClick>
                            <UsersIcon aria-hidden='true' />
                            <span className='flex min-w-0 flex-col gap-0.5'>
                                <span>Family</span>
                                <span className='text-muted-foreground text-xs'>
                                    Shared expenses & goals
                                </span>
                            </span>
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value='personal' aria-label='Personal' closeOnClick>
                            <LockKeyholeIcon aria-hidden='true' />
                            <span className='flex min-w-0 flex-col gap-0.5'>
                                <span>Personal</span>
                                <span className='text-muted-foreground text-xs'>
                                    Private finances · Only you
                                </span>
                            </span>
                        </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
