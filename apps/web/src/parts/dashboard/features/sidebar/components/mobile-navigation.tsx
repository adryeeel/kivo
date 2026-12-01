import { cn } from '@kivo/ui/lib/utils';

import type { Hub } from '../../../helpers/finance';
import type { View } from '../../../const/navigation';
import { navigationByHub } from '../../../const/navigation';

interface Props {
    hub: Hub;
    view: View;
    onNavigate: (hub: Hub, view: View) => void;
}

export function MobileNavigation({ hub, view, onNavigate }: Props) {
    const primary =
        hub === 'personal'
            ? ['overview', 'expenses', 'budget', 'insights']
            : ['overview', 'expenses', 'goals', 'insights'];

    return (
        <nav
            aria-label='Mobile dashboard'
            className='bg-sidebar/95 fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden'
        >
            {navigationByHub[hub]
                .filter((item) => primary.includes(item.id))
                .map(({ id, label, icon: Icon }) => {
                    const navigate = () => onNavigate(hub, id);

                    return (
                        <button
                            key={id}
                            type='button'
                            aria-label={label}
                            aria-current={view === id ? 'page' : undefined}
                            onClick={navigate}
                            className={cn(
                                'text-muted-foreground focus-visible:outline-ring flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[0.6875rem] leading-tight font-medium wrap-anywhere outline-offset-2',
                                view === id && 'bg-sidebar-accent text-sidebar-accent-foreground',
                            )}
                        >
                            <Icon className='size-5 shrink-0' aria-hidden='true' />
                            {label}
                        </button>
                    );
                })}
        </nav>
    );
}
