import type { Hub, Member } from '@dashboard/model';
import { type View, navigationGroupsByHub } from '@dashboard/routes';
import { DashboardLink, useDashboardNavigation } from '@dashboard/navigation';

import { Separator } from '@kivo/ui/primitive/separator';
import { SettingsIcon, CircleHelpIcon } from '@kivo/ui/icons/symbols';
import {
    SidebarMenu,
    SidebarGroup,
    SidebarFooter,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarContent as SidebarScroll,
} from '@kivo/ui/primitive/sidebar';

import { AccountMenu } from './account-menu';

interface Props {
    hub: Hub;
    view: View;
    account?: Member;
    onClose: () => void;
    onHelp: (trigger: HTMLButtonElement) => void;
    onSettings: (trigger: HTMLButtonElement) => void;
}

const destinationClass =
    'relative rounded-lg data-active:bg-primary/10 data-active:text-primary data-active:font-semibold data-active:before:bg-primary data-active:before:absolute data-active:before:inset-y-2.5 data-active:before:left-0.5 data-active:before:w-0.5 data-active:before:rounded-full';

const menuRowClass =
    'h-auto min-h-10 gap-2 border border-transparent px-2 py-0 transition-none group-data-[collapsible=icon]:w-full! group-data-[collapsible=icon]:px-2! group-data-[collapsible=icon]:py-0! group-data-[collapsible=icon]:[&>span:last-child]:opacity-0 max-md:[&>span:last-child]:overflow-visible max-md:[&>span:last-child]:whitespace-normal [@media(pointer:coarse)]:min-h-11 motion-safe:[&>span:last-child]:transition-opacity';

export function SidebarContent({ hub, view, onHelp, account, onClose, onSettings }: Props) {
    const { href } = useDashboardNavigation();

    const openSettings = (event: React.MouseEvent<HTMLButtonElement>) =>
        onSettings(event.currentTarget);
    const openHelp = (event: React.MouseEvent<HTMLButtonElement>) => onHelp(event.currentTarget);

    return (
        <>
            <SidebarScroll className='flex-none overflow-visible group-data-[collapsible=icon]:overflow-y-auto md:flex-1 md:overflow-auto'>
                <SidebarGroup className='pt-1'>
                    <p className='text-muted-foreground mt-3 mb-2 truncate px-2 text-[0.6875rem] font-semibold tracking-widest uppercase group-data-[collapsible=icon]:invisible'>
                        Dashboard
                    </p>
                    <nav
                        aria-label={`${hub === 'personal' ? 'Personal' : 'Family'} dashboard`}
                        className='flex shrink-0 flex-col gap-1'
                    >
                        {navigationGroupsByHub[hub].map((group) => (
                            <SidebarMenu key={group[0].id} className='gap-1'>
                                {group.map(({ id, label, icon: Icon }) => {
                                    return (
                                        <SidebarMenuItem key={id}>
                                            <SidebarMenuButton
                                                render={
                                                    <DashboardLink
                                                        href={href(id)}
                                                        onNavigate={onClose}
                                                    />
                                                }
                                                isActive={view === id}
                                                aria-label={label}
                                                aria-current={view === id ? 'page' : undefined}
                                                className={`${menuRowClass} ${destinationClass}`}
                                                tooltip={label}
                                            >
                                                <span className='flex size-7 shrink-0 items-center justify-center'>
                                                    <Icon
                                                        className='size-[1.125rem]'
                                                        aria-hidden='true'
                                                    />
                                                </span>
                                                <span>{label}</span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        ))}
                    </nav>
                </SidebarGroup>
            </SidebarScroll>
            <SidebarFooter className='mt-auto shrink-0 gap-2'>
                <Separator />
                <SidebarMenu className='gap-1'>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            type='button'
                            aria-label='Settings'
                            className={menuRowClass}
                            tooltip='Settings'
                            onClick={openSettings}
                        >
                            <span className='flex size-7 shrink-0 items-center justify-center'>
                                <SettingsIcon aria-hidden='true' />
                            </span>
                            <span>Settings</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            type='button'
                            aria-label='Help & preview'
                            className={menuRowClass}
                            tooltip='Help & preview'
                            onClick={openHelp}
                        >
                            <span className='flex size-7 shrink-0 items-center justify-center'>
                                <CircleHelpIcon aria-hidden='true' />
                            </span>
                            <span>Help & preview</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                {account && (
                    <div className='pt-1'>
                        <AccountMenu member={account} />
                    </div>
                )}
            </SidebarFooter>
        </>
    );
}
