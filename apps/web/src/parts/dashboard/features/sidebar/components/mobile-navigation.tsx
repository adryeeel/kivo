import { cn } from '@kivo/ui/lib/utils';
import { Button } from '@kivo/ui/primitive/button';

import type { Hub } from '@/parts/dashboard/helpers/finance';
import type { View } from '@/parts/dashboard/const/navigation';
import { navigationByHub } from '@/parts/dashboard/const/navigation';

interface Props {
    hub: Hub;
    view: View;
    onNavigate: (hub: Hub, view: View) => void;
}

export function MobileNavigation({ hub, view, onNavigate }: Props) {
    const primary =
        hub === 'personal'
            ? ['overview', 'expenses', 'savings', 'insights']
            : ['overview', 'expenses', 'goals', 'insights'];

    return (
        <nav
            aria-label='Mobile dashboard'
            className='bg-card/95 fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 gap-1 border-t px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden'
        >
            {navigationByHub[hub]
                .filter((item) => primary.includes(item.id))
                .map(({ id, label, icon: Icon }) => {
                    const active = view === id;
                    const navigate = () => onNavigate(hub, id);

                    return (
                        <Button
                            variant='ghost'
                            key={id}
                            type='button'
                            aria-label={label}
                            aria-current={active ? 'page' : undefined}
                            onClick={navigate}
                            className={cn(
                                'text-muted-foreground hover:text-foreground h-auto min-h-12 min-w-0 flex-col gap-0.5 rounded-lg px-0.5 py-0.5 text-xs leading-tight wrap-anywhere whitespace-normal hover:bg-transparent',
                                active && 'text-primary hover:text-primary font-semibold',
                            )}
                        >
                            <span
                                aria-hidden='true'
                                className={cn(
                                    'flex size-8 shrink-0 items-center justify-center rounded-full',
                                    active && 'bg-primary/10',
                                )}
                            >
                                <Icon className='size-5' strokeWidth={active ? 2.4 : 1.8} />
                            </span>
                            {label}
                        </Button>
                    );
                })}
        </nav>
    );
}
