'use client';

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';

import { cn } from '@kivo/ui/lib/utils';

function Tabs(props: TabsPrimitive.Root.Props) {
    return <TabsPrimitive.Root data-slot='tabs' {...props} />;
}

function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
    return (
        <TabsPrimitive.List
            data-slot='tabs-list'
            className={cn(
                'bg-muted text-muted-foreground inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg p-1',
                className,
            )}
            {...props}
        />
    );
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Tab>) {
    return (
        <TabsPrimitive.Tab
            data-slot='tabs-trigger'
            className={cn(
                'text-foreground/70 data-active:bg-background data-active:text-foreground focus-visible:ring-ring/50 inline-flex min-h-8 items-center justify-center rounded-md px-3 py-1 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 data-active:shadow-xs pointer-coarse:min-h-11',
                className,
            )}
            {...props}
        />
    );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
    return (
        <TabsPrimitive.Panel
            data-slot='tabs-content'
            className={cn(
                'focus-visible:ring-ring/50 min-w-0 outline-none focus-visible:ring-[3px]',
                className,
            )}
            {...props}
        />
    );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
