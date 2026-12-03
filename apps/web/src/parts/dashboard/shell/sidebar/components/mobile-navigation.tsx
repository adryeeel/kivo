import type { View } from '@dashboard/routes';
import type { Hub } from '@dashboard/finance';
import { navigationByHub } from '@dashboard/routes';
import { DashboardLink, useDashboardNavigation } from '@dashboard/navigation';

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
            className='bg-sidebar/95 fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden'
        >
            {navigationByHub[hub]
                .filter(({ dock }) => dock === 'both' || dock === hub)
                .map(({ id, label, icon: Icon }) => {
                    return (
                        <DashboardLink
                            key={id}
                            href={href(id)}
                            aria-label={label}
                            aria-current={view === id ? 'page' : undefined}
                            className={cn(
                                'text-muted-foreground focus-visible:outline-ring flex min-h-11 min-w-0 items-center justify-center rounded-xl outline-offset-2',
                                view === id && 'bg-sidebar-accent text-sidebar-accent-foreground',
                            )}
                        >
                            <Icon className='size-5' aria-hidden='true' />
                        </DashboardLink>
                    );
                })}
        </nav>
    );
}
