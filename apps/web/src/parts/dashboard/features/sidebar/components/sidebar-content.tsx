import { cn } from '@kivo/ui/lib/utils';
import { Button } from '@kivo/ui/primitive/button';
import { SettingsIcon, CircleHelpIcon } from '@kivo/ui/icons/symbols';

import type { View } from '../../../const/navigation';
import { navigationByHub } from '../../../const/navigation';
import type { Hub, DashboardSnapshot } from '../../../helpers/finance';

import { AccountMenu } from './account-menu';
import { SpaceSwitcher } from './space-switcher';

interface Props {
    hub: Hub;
    view: View;
    spaces: DashboardSnapshot;
    onClose: () => void;
    onNavigate: (hub: Hub, view: View) => void;
    onHelp: (trigger: HTMLButtonElement) => void;
    onSettings: (trigger: HTMLButtonElement) => void;
    onAccount: (trigger: HTMLButtonElement) => void;
}

export function SidebarContent({
    hub,
    view,
    spaces,
    onHelp,
    onClose,
    onAccount,
    onNavigate,
    onSettings,
}: Props) {
    const current = spaces.personal.members.find(
        (member) => member.id === spaces.personal.currentMemberId,
    );

    const changeSpace = (next: Hub) => onNavigate(next, 'overview');
    const openSettings = (event: React.MouseEvent<HTMLButtonElement>) =>
        onSettings(event.currentTarget);
    const openHelp = (event: React.MouseEvent<HTMLButtonElement>) => {
        onClose();
        onHelp(event.currentTarget);
    };

    return (
        <div className='-m-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-1'>
            <SpaceSwitcher hub={hub} spaces={spaces} onChange={changeSpace} />
            <nav
                aria-label={`${hub === 'personal' ? 'Personal' : 'Family'} dashboard`}
                className='flex shrink-0 flex-col gap-1'
            >
                {navigationByHub[hub].map(({ id, label, icon: Icon }) => {
                    const navigate = () => {
                        onNavigate(hub, id);
                        onClose();
                    };

                    return (
                        <button
                            key={id}
                            type='button'
                            onClick={navigate}
                            aria-current={view === id ? 'page' : undefined}
                            className={cn(
                                'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-ring flex min-h-10 items-center gap-3 rounded-lg border border-transparent px-2 text-left text-sm outline-offset-2 focus-visible:outline-2 [@media(pointer:coarse)]:min-h-11',
                                view === id &&
                                    'bg-sidebar-accent text-sidebar-accent-foreground font-medium',
                            )}
                        >
                            <span className='flex size-9 shrink-0 items-center justify-center'>
                                <Icon className='size-4' aria-hidden='true' />
                            </span>
                            <span>{label}</span>
                        </button>
                    );
                })}
            </nav>
            <div className='mt-auto flex shrink-0 flex-col gap-1 pt-8'>
                <Button
                    size='sm'
                    variant='ghost'
                    className='min-h-10 w-full justify-start gap-3 px-2 py-0'
                    onClick={openSettings}
                >
                    <span className='flex size-9 shrink-0 items-center justify-center'>
                        <SettingsIcon aria-hidden='true' />
                    </span>
                    <span>Dashboard settings</span>
                </Button>
                <Button
                    size='sm'
                    variant='ghost'
                    className='min-h-10 w-full justify-start gap-3 px-2 py-0'
                    onClick={openHelp}
                >
                    <span className='flex size-9 shrink-0 items-center justify-center'>
                        <CircleHelpIcon aria-hidden='true' />
                    </span>
                    <span>Help & preview</span>
                </Button>
                {current && (
                    <div className='pt-3'>
                        <AccountMenu member={current} onOpen={onAccount} />
                    </div>
                )}
            </div>
        </div>
    );
}
