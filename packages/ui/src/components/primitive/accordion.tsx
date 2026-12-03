'use client';

import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';

import { cn } from '@kivo/ui/lib/utils';
import { DisclosureChevron, disclosureTriggerClass } from '@kivo/ui/primitive/collapsible';

function Accordion<Value>(props: AccordionPrimitive.Root.Props<Value>) {
    return <AccordionPrimitive.Root data-slot='accordion' {...props} />;
}

function AccordionItem(props: AccordionPrimitive.Item.Props) {
    return <AccordionPrimitive.Item data-slot='accordion-item' {...props} />;
}

function AccordionTrigger({
    children,
    className,
    heading: Heading = 'h3',
    ...props
}: AccordionPrimitive.Trigger.Props & { className?: string; heading?: 'h3' | 'h4' }) {
    return (
        <AccordionPrimitive.Header data-slot='accordion-header' render={<Heading />}>
            <AccordionPrimitive.Trigger
                data-slot='accordion-trigger'
                className={cn(disclosureTriggerClass, 'py-3', className)}
                {...props}
            >
                {children}
                <DisclosureChevron />
            </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
    );
}

function AccordionContent({
    className,
    ...props
}: AccordionPrimitive.Panel.Props & {
    className?: string;
}) {
    return (
        <AccordionPrimitive.Panel
            data-slot='accordion-content'
            className={cn('pb-3', className)}
            {...props}
        />
    );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
