import type { ReactNode } from 'react';

import { cn } from '@kivo/ui/lib/utils';

interface Props {
    subtle?: boolean;
    children: ReactNode;
}

export function PreviewBanner({ children, subtle = false }: Props) {
    return (
        <aside
            aria-label='Preview notice'
            className={cn(
                'bg-[#e2f2eb] px-4 text-center text-xs font-medium text-[#275747] dark:bg-[#203a32] dark:text-[#c0e8d8]',
                subtle
                    ? 'py-1.5 pt-[max(0.375rem,env(safe-area-inset-top))] leading-5 md:sticky md:top-0 md:z-20'
                    : 'py-2 pt-[max(0.5rem,env(safe-area-inset-top))] leading-6',
            )}
        >
            {children}
        </aside>
    );
}
