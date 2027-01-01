'use client';

import { cn } from 'cn';
import * as React from 'react';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import { CheckIcon, ChevronUpIcon, ChevronDownIcon } from 'lucide-react';

const Select = SelectPrimitive.Root;

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
    return (
        <SelectPrimitive.Group
            data-slot='select-group'
            className={cn('scroll-my-1.5 p-1.5', className)}
            {...props}
        />
    );
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
    return (
        <SelectPrimitive.Value
            data-slot='select-value'
            className={cn('flex flex-1 text-left', className)}
            {...props}
        />
    );
}

function SelectTrigger({
    children,
    className,
    size = 'default',
    indicator = <ChevronDownIcon className='text-muted-foreground pointer-events-none size-4' />,
    ...props
}: SelectPrimitive.Trigger.Props & {
    size?: 'sm' | 'default';
    indicator?: React.ReactElement;
}) {
    return (
        <SelectPrimitive.Trigger
            data-slot='select-trigger'
            data-size={size}
            className={cn(
                "border-border bg-card focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 flex h-auto min-h-9 w-fit max-w-full min-w-0 items-center justify-between gap-1.5 rounded-lg border px-3 py-1.5 text-sm whitespace-nowrap transition-[color,box-shadow,background-color] outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3 data-[size=sm]:h-auto data-[size=sm]:min-h-8 data-[size=sm]:py-1.5 *:data-[slot=select-value]:flex *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 *:data-[slot=select-value]:truncate [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [@media(pointer:coarse)]:data-[size=sm]:min-h-11",
                className,
            )}
            {...props}
        >
            {children}
            <SelectPrimitive.Icon render={indicator} />
        </SelectPrimitive.Trigger>
    );
}

function SelectContent({
    children,
    className,
    sideOffset = 4,
    side = 'bottom',
    alignOffset = 0,
    align = 'center',
    alignItemWithTrigger = true,
    ...props
}: SelectPrimitive.Popup.Props &
    Pick<
        SelectPrimitive.Positioner.Props,
        'align' | 'alignOffset' | 'side' | 'sideOffset' | 'alignItemWithTrigger'
    >) {
    return (
        <SelectPrimitive.Portal>
            <SelectPrimitive.Positioner
                side={side}
                sideOffset={sideOffset}
                align={align}
                alignOffset={alignOffset}
                alignItemWithTrigger={alignItemWithTrigger}
                className='isolate z-50'
            >
                <SelectPrimitive.Popup
                    data-slot='select-content'
                    data-align-trigger={alignItemWithTrigger}
                    className={cn(
                        'text-popover-foreground ring-foreground/5 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 dark:ring-foreground/10 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 bg-popover **:data-[slot$=-item]:focus:bg-foreground/10 **:data-[slot$=-item]:data-highlighted:bg-primary/10 **:data-[slot$=-separator]:bg-foreground/5 **:data-[slot$=-trigger]:focus:bg-foreground/10 **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[variant=destructive]:focus:bg-foreground/10! **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground! relative isolate z-50 max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[min(9rem,var(--available-width))] origin-(--transform-origin) animate-none! overflow-x-hidden overflow-y-auto rounded-xl shadow-lg ring-1 duration-100 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 data-[align-trigger=true]:animate-none',
                        className,
                    )}
                    {...props}
                >
                    <SelectScrollUpButton />
                    <SelectPrimitive.List>{children}</SelectPrimitive.List>
                    <SelectScrollDownButton />
                </SelectPrimitive.Popup>
            </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
    );
}

function SelectMenu({
    icon,
    items,
    trigger,
    ...props
}: Omit<SelectPrimitive.Root.Props<string>, 'items' | 'children' | 'multiple'> & {
    items: { value: string; label: string }[];
    trigger: Pick<
        React.ComponentProps<typeof SelectTrigger>,
        'id' | 'size' | 'className' | 'aria-label'
    >;
    icon?: React.ReactNode;
}) {
    return (
        <Select items={items} {...props}>
            <SelectTrigger className='w-full' {...trigger}>
                {icon}
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    {items.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                            {label}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    );
}

function SelectLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
    return (
        <SelectPrimitive.GroupLabel
            data-slot='select-label'
            className={cn('text-muted-foreground px-3 py-2.5 text-xs', className)}
            {...props}
        />
    );
}

function SelectItem({ children, className, ...props }: SelectPrimitive.Item.Props) {
    return (
        <SelectPrimitive.Item
            data-slot='select-item'
            className={cn(
                "data-selected:bg-primary/10 data-selected:text-primary focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground relative flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-md py-2 pr-8 pl-3 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
                className,
            )}
            {...props}
        >
            <SelectPrimitive.ItemText className='flex min-w-0 flex-1 gap-2 wrap-anywhere whitespace-normal'>
                {children}
            </SelectPrimitive.ItemText>
            <SelectPrimitive.ItemIndicator
                render={
                    <span className='pointer-events-none absolute right-2 flex size-4 items-center justify-center' />
                }
            >
                <CheckIcon className='pointer-events-none' />
            </SelectPrimitive.ItemIndicator>
        </SelectPrimitive.Item>
    );
}

function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
    return (
        <SelectPrimitive.Separator
            data-slot='select-separator'
            className={cn('bg-border pointer-events-none -mx-1.5 my-1.5 h-px', className)}
            {...props}
        />
    );
}

function SelectScrollUpButton({
    className,
    ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
    return (
        <SelectPrimitive.ScrollUpArrow
            data-slot='select-scroll-up-button'
            className={cn(
                "bg-popover top-0 z-10 flex w-full cursor-pointer items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4",
                className,
            )}
            {...props}
        >
            <ChevronUpIcon />
        </SelectPrimitive.ScrollUpArrow>
    );
}

function SelectScrollDownButton({
    className,
    ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
    return (
        <SelectPrimitive.ScrollDownArrow
            data-slot='select-scroll-down-button'
            className={cn(
                "bg-popover bottom-0 z-10 flex w-full cursor-pointer items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4",
                className,
            )}
            {...props}
        >
            <ChevronDownIcon />
        </SelectPrimitive.ScrollDownArrow>
    );
}

export {
    Select,
    SelectMenu,
    SelectItem,
    SelectGroup,
    SelectLabel,
    SelectValue,
    SelectContent,
    SelectTrigger,
    SelectSeparator,
    SelectScrollUpButton,
    SelectScrollDownButton,
};
