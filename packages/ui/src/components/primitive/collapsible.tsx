'use client';

import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';

import { cn } from '@kivo/ui/lib/utils';
import { ChevronDownIcon } from '@kivo/ui/icons/symbols';

const disclosureTriggerClass =
    'group focus-visible:outline-ring hover:text-primary flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-sm text-left text-sm font-medium outline-offset-2 focus-visible:outline-2';

function DisclosureChevron() {
    return (
        <ChevronDownIcon
            aria-hidden='true'
            data-icon='inline-end'
            className='text-muted-foreground size-4 shrink-0 group-aria-expanded:rotate-180 motion-safe:transition-transform'
        />
    );
}

function Collapsible(props: CollapsiblePrimitive.Root.Props) {
    return <CollapsiblePrimitive.Root data-slot='collapsible' {...props} />;
}

function CollapsibleTrigger({
    children,
    className,
    ...props
}: CollapsiblePrimitive.Trigger.Props & { className?: string }) {
    return (
        <CollapsiblePrimitive.Trigger
            data-slot='collapsible-trigger'
            className={cn(disclosureTriggerClass, className)}
            {...props}
        >
            {children}
            <DisclosureChevron />
        </CollapsiblePrimitive.Trigger>
    );
}

function CollapsibleContent(props: CollapsiblePrimitive.Panel.Props) {
    return <CollapsiblePrimitive.Panel data-slot='collapsible-content' {...props} />;
}

export {
    Collapsible,
    DisclosureChevron,
    CollapsibleTrigger,
    CollapsibleContent,
    disclosureTriggerClass,
};
