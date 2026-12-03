'use client';

import { cn } from 'cn';
import * as React from 'react';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
    return <PopoverPrimitive.Root data-slot='popover' {...props} />;
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
    return <PopoverPrimitive.Trigger data-slot='popover-trigger' {...props} />;
}

function PopoverContent({
    anchor,
    className,
    sideOffset = 4,
    alignOffset = 0,
    side = 'bottom',
    align = 'center',
    ...props
}: PopoverPrimitive.Popup.Props &
    Pick<
        PopoverPrimitive.Positioner.Props,
        'align' | 'alignOffset' | 'anchor' | 'side' | 'sideOffset'
    >) {
    return (
        <PopoverPrimitive.Portal>
            <PopoverPrimitive.Positioner
                align={align}
                alignOffset={alignOffset}
                side={side}
                anchor={anchor}
                sideOffset={sideOffset}
                className='isolate z-50'
            >
                <PopoverPrimitive.Popup
                    data-slot='popover-content'
                    className={cn(
                        'bg-popover text-popover-foreground ring-border data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 z-50 flex w-72 max-w-[min(var(--available-width),calc(100vw-2rem))] origin-(--transform-origin) flex-col gap-4 rounded-xl p-4 text-sm shadow-lg ring-1 outline-hidden duration-100 motion-reduce:animate-none',
                        className,
                    )}
                    {...props}
                />
            </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
    );
}

function PopoverHeader({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot='popover-header'
            className={cn('flex flex-col gap-1 text-sm', className)}
            {...props}
        />
    );
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
    return (
        <PopoverPrimitive.Title
            data-slot='popover-title'
            className={cn('text-base font-medium', className)}
            {...props}
        />
    );
}

function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
    return (
        <PopoverPrimitive.Description
            data-slot='popover-description'
            className={cn('text-muted-foreground leading-6', className)}
            {...props}
        />
    );
}

export { Popover, PopoverTitle, PopoverHeader, PopoverContent, PopoverTrigger, PopoverDescription };
