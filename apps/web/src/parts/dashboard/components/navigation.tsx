import Link from 'next/link';
import type { RefObject } from 'react';

import { cn } from '@kivo/ui/lib/utils';
import { Button } from '@kivo/ui/primitive/button';
import { SheetClose, SheetTitle, SheetContent } from '@kivo/ui/primitive/sheet';
import { Avatar, AvatarImage, AvatarGroup, AvatarFallback } from '@kivo/ui/primitive/avatar';
import {
    Select,
    SelectItem,
    SelectValue,
    SelectGroup,
    SelectTrigger,
    SelectContent,
} from '@kivo/ui/primitive/select';
import {
    XIcon,
    UsersIcon,
    PanelLeftIcon,
    CircleHelpIcon,
    LockKeyholeIcon,
    ChevronRightIcon,
    ChevronsUpDownIcon,
} from '@kivo/ui/icons/symbols';

import { Brand } from '@/components/brand';
import { ThemeSwitch } from '@/components/theme-switch';

import type { View } from '../const/navigation';
import { navigation, navigationByHub } from '../const/navigation';
import type { Hub, DashboardData, DashboardSnapshot } from '../helpers/finance';

interface Props {
    hub: Hub;
    view: View;
    onNavigate: (hub: Hub, view: View) => void;
    onHelp: (trigger: HTMLButtonElement) => void;
}

interface SidebarProps extends Props {
    spaces: DashboardSnapshot;
    onClose: () => void;
    finalFocus: RefObject<HTMLButtonElement | null>;
}

function SidebarContent({ hub, view, spaces, onHelp, onClose, onNavigate }: SidebarProps) {
    const current = spaces.personal.members.find(
        (member) => member.id === spaces.personal.currentMemberId,
    );
    const isPersonal = hub === 'personal';

    return (
        <div className='flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain'>
            <div className='flex shrink-0 flex-col gap-3 border-b px-3 py-4'>
                <span className='text-muted-foreground px-2 text-xs font-medium'>Your space</span>
                <Select
                    value={hub}
                    onValueChange={(value) => {
                        if (value === 'family' || value === 'personal')
                            onNavigate(value, 'overview');
                    }}
                    items={[
                        { value: 'family', label: 'Family' },
                        { value: 'personal', label: 'Personal' },
                    ]}
                >
                    <SelectTrigger
                        size='sm'
                        aria-label='Select workspace'
                        indicator={<ChevronsUpDownIcon aria-hidden='true' />}
                        className='w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal'
                    >
                        <SelectValue>
                            <span className='flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1'>
                                {isPersonal ? (
                                    <LockKeyholeIcon aria-hidden='true' />
                                ) : (
                                    <UsersIcon aria-hidden='true' />
                                )}
                                <span>{isPersonal ? 'Personal' : 'Family'}</span>
                            </span>
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value='family'>
                                <UsersIcon aria-hidden='true' />
                                Family
                            </SelectItem>
                            <SelectItem value='personal'>
                                <LockKeyholeIcon aria-hidden='true' />
                                Personal
                            </SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
                <p className='text-muted-foreground px-2 text-xs'>
                    {isPersonal ? 'Private · Only you' : spaces.family.workspace.name}
                </p>
            </div>
            <div className='flex flex-1 shrink-0 flex-col gap-6 px-3 py-4'>
                <nav
                    aria-label={`${isPersonal ? 'Personal' : 'Family'} dashboard`}
                    className='flex flex-col gap-1'
                >
                    {navigationByHub[hub].map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            type='button'
                            onClick={() => {
                                onNavigate(hub, id);
                                onClose();
                            }}
                            aria-current={view === id ? 'page' : undefined}
                            className={cn(
                                'text-muted-foreground hover:bg-muted hover:text-foreground active:bg-muted focus-visible:outline-ring flex min-h-9 items-center gap-2.5 rounded-md px-2.5 text-left text-sm outline-offset-2 [@media(pointer:coarse)]:min-h-11',
                                view === id && 'bg-muted text-foreground font-medium',
                            )}
                        >
                            <Icon
                                className={cn('size-4 shrink-0', view === id && 'text-primary')}
                                aria-hidden='true'
                            />
                            {label}
                        </button>
                    ))}
                </nav>
                <div className='mt-auto pt-2'>
                    <Button
                        size='sm'
                        variant='ghost'
                        className='w-full justify-start'
                        onClick={(event) => {
                            onClose();
                            onHelp(event.currentTarget);
                        }}
                    >
                        <CircleHelpIcon data-icon='inline-start' aria-hidden='true' />
                        Help & preview
                    </Button>
                </div>
            </div>
            <div className='flex shrink-0 items-center gap-2.5 border-t px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]'>
                <Avatar>
                    <AvatarImage src={current?.avatar} alt='' />
                    <AvatarFallback>{current?.name.slice(0, 1)}</AvatarFallback>
                </Avatar>
                <div className='flex min-w-0 flex-col gap-0.5'>
                    <p className='text-sm font-medium'>{current?.name}</p>
                    <p className='text-muted-foreground text-xs'>Demo account</p>
                </div>
            </div>
        </div>
    );
}

export function DashboardSidebar(props: SidebarProps) {
    return (
        <>
            <aside className='bg-background sticky top-0 hidden h-[calc(100svh-2rem)] min-h-96 flex-col border-r lg:flex'>
                <div className='flex min-h-14 shrink-0 items-center border-b px-5 py-2 [@media(pointer:coarse)]:min-h-16'>
                    <Link href='/' aria-label='Kivo home' className='flex w-fit'>
                        <Brand />
                    </Link>
                </div>
                <SidebarContent {...props} />
            </aside>
            <SheetContent
                side='left'
                finalFocus={props.finalFocus}
                showCloseButton={false}
                className='data-[side=left]:w-[min(20rem,calc(100%-1rem))]'
            >
                <div className='flex min-h-14 shrink-0 items-center justify-between gap-2 border-b px-4 py-2 sm:px-7 [@media(pointer:coarse)]:min-h-16'>
                    <SheetTitle className='sr-only'>Dashboard navigation</SheetTitle>
                    <Link href='/' aria-label='Kivo home' className='flex min-w-0'>
                        <Brand />
                    </Link>
                    <SheetClose
                        render={<Button size='icon-sm' variant='ghost' aria-label='Close' />}
                    >
                        <XIcon aria-hidden='true' />
                    </SheetClose>
                </div>
                <SidebarContent {...props} />
            </SheetContent>
        </>
    );
}

export function DashboardHeader({
    hub,
    data,
    view,
    onOpenSidebar,
    sidebarTrigger,
}: {
    data: DashboardData;
    sidebarTrigger: RefObject<HTMLButtonElement | null>;
    onOpenSidebar: () => void;
} & Pick<Props, 'hub' | 'view'>) {
    const isPersonal = hub === 'personal';

    return (
        <header className='bg-background flex min-h-14 min-w-0 flex-wrap items-center justify-between gap-3 border-b px-4 py-2 sm:px-7 [@media(pointer:coarse)]:min-h-16'>
            <div className='flex min-w-0 items-center gap-2'>
                <div className='flex w-[28px] shrink-0 items-center lg:hidden'>
                    <Button
                        size='icon-sm'
                        variant='ghost'
                        className='-ml-2 lg:hidden [@media(pointer:coarse)]:-ml-3.5'
                        aria-label='Open sidebar'
                        aria-haspopup='dialog'
                        ref={sidebarTrigger}
                        onClick={onOpenSidebar}
                    >
                        <PanelLeftIcon aria-hidden='true' />
                    </Button>
                </div>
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
                <span className='bg-border hidden h-4 w-px sm:block' />
                <ThemeSwitch compact />
            </div>
        </header>
    );
}

export function MobileNavigation({ hub, view, onNavigate }: Omit<Props, 'onHelp'>) {
    const primary =
        hub === 'personal'
            ? ['overview', 'expenses', 'budget', 'insights']
            : ['overview', 'expenses', 'goals', 'insights'];

    return (
        <nav
            aria-label='Mobile dashboard'
            className='bg-background/95 fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden'
        >
            {navigation
                .filter((item) => primary.includes(item.id))
                .map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        type='button'
                        aria-label={label}
                        aria-current={view === id ? 'page' : undefined}
                        onClick={() => onNavigate(hub, id)}
                        className={cn(
                            'text-muted-foreground focus-visible:outline-ring flex min-h-11 min-w-0 items-center justify-center rounded-xl outline-offset-2',
                            view === id && 'bg-primary/5 text-primary',
                        )}
                    >
                        <Icon className='size-5' aria-hidden='true' />
                    </button>
                ))}
        </nav>
    );
}
