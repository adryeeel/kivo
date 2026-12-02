import { cn } from 'cn';
import type { ComponentProps } from 'react';

function Alert({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            role='alert'
            data-slot='alert'
            className={cn(
                'bg-card text-card-foreground relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 rounded-lg border px-3 py-2.5 text-sm has-[>svg]:grid-cols-[1rem_minmax(0,1fr)] has-[>svg]:gap-x-2.5 [&>svg]:mt-0.5 [&>svg]:size-4',
                className,
            )}
            {...props}
        />
    );
}

function AlertTitle({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot='alert-title'
            className={cn('col-start-2 min-w-0 font-medium', className)}
            {...props}
        />
    );
}

function AlertDescription({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot='alert-description'
            className={cn('col-start-2 min-w-0 text-xs', className)}
            {...props}
        />
    );
}

export { Alert, AlertTitle, AlertDescription };
