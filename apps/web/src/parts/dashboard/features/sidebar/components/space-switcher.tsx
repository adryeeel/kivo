import { Button } from '@kivo/ui/primitive/button';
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
                    <Button
                        variant='ghost'
                        className='h-auto w-full justify-start gap-3 px-2 py-2 text-left whitespace-normal'
                    />
                }
            >
                <span className='bg-sidebar-accent flex size-9 shrink-0 items-center justify-center rounded-lg'>
                    <Icon aria-hidden='true' />
                </span>
                <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                    <span className='text-sm font-medium'>{name}</span>
                    <span className='text-muted-foreground text-xs font-normal'>
                        {isPersonal ? 'Only you' : spaces.family.workspace.name}
                    </span>
                </span>
                <ChevronsUpDownIcon aria-hidden='true' />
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
