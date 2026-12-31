import type { Hub } from '@dashboard/model';
import { type View, navigationByHub } from '@dashboard/routes';
import { DashboardButtonLink, useDashboardNavigation } from '@dashboard/navigation';

import { cn } from '@kivo/ui/lib/utils';

interface Props {
    hub: Hub;
    view: View;
}

export function MobileNavigation({ hub, view }: Props) {
    const { href } = useDashboardNavigation();

    return (
        <nav
            aria-label='Mobile dashboard'
            className='bg-card/95 fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 gap-1 border-t px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_#102d2510] backdrop-blur-lg md:hidden'
        >
            {navigationByHub[hub]
                .filter(({ dock }) => dock === 'both' || dock === hub)
                .map(({ id, label, icon: Icon }) => {
                    const active = view === id;

                    return (
                        <DashboardButtonLink
                            variant='ghost'
                            key={id}
                            href={href(id)}
                            aria-label={label}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                                'text-muted-foreground hover:text-foreground h-auto min-h-12 min-w-0 flex-col gap-0.5 rounded-lg px-0.5 py-0.5 text-xs leading-tight wrap-anywhere whitespace-normal hover:bg-transparent',
                                active && 'text-primary hover:text-primary font-semibold',
                            )}
                        >
                            <span
                                aria-hidden='true'
                                className={cn(
                                    'flex h-8 w-12 max-w-full shrink-0 items-center justify-center rounded-full',
                                    active && 'bg-primary/15',
                                )}
                            >
                                <Icon className='size-5' strokeWidth={active ? 2.4 : 1.8} />
                            </span>
                            {label}
                        </DashboardButtonLink>
                    );
                })}
        </nav>
    );
}
