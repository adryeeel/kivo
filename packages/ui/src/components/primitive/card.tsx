import { cn } from 'cn';
import type * as React from 'react';

function Card({
    className,
    size = 'default',
    variant = 'default',
    ...props
}: React.ComponentProps<'div'> & { size?: 'default' | 'sm'; variant?: 'default' | 'outline' }) {
    return (
        <div
            data-slot='card'
            data-size={size}
            data-variant={variant}
            className={cn(
                'group/card bg-card text-card-foreground ring-border flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl py-(--card-spacing) text-sm shadow-[0_2px_5px_#16372e08] ring-1 [--card-spacing:--spacing(6)] has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)] sm:data-[size=sm]:[--card-spacing:--spacing(5)] *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl',
                className,
            )}
            {...props}
        />
    );
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot='card-header'
            className={cn(
                'group/card-header @container/card-header grid auto-rows-min items-start gap-1.5 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)',
                className,
            )}
            {...props}
        />
    );
}

function CardTitle({
    className,
    as: Heading = 'div',
    ...props
}: React.ComponentProps<'div'> & { as?: 'div' | 'h2' | 'h3' | 'h4' }) {
    return (
        <Heading
            data-slot='card-title'
            className={cn(
                'font-heading text-[1.0625rem] leading-6 font-bold tracking-tight',
                className,
            )}
            {...props}
        />
    );
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot='card-description'
            className={cn('text-muted-foreground text-sm', className)}
            {...props}
        />
    );
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot='card-action'
            className={cn(
                '[&>a]:text-primary col-start-2 row-span-2 row-start-1 self-start justify-self-end [&>a]:font-semibold',
                className,
            )}
            {...props}
        />
    );
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div data-slot='card-content' className={cn('px-(--card-spacing)', className)} {...props} />
    );
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot='card-footer'
            className={cn(
                'flex items-center rounded-b-xl px-(--card-spacing) [.border-t]:pt-(--card-spacing)',
                className,
            )}
            {...props}
        />
    );
}

export { Card, CardTitle, CardHeader, CardFooter, CardAction, CardContent, CardDescription };
