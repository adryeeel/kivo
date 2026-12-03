'use client';

import { CheckIcon } from 'lucide-react';
import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';

import { cn } from '@kivo/ui/lib/utils';

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
    return (
        <CheckboxPrimitive.Root
            data-slot='checkbox'
            className={cn(
                'border-input bg-card text-primary-foreground focus-visible:ring-ring/50 data-checked:border-primary data-checked:bg-primary inline-flex size-5 shrink-0 items-center justify-center rounded border outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        >
            <CheckboxPrimitive.Indicator
                data-slot='checkbox-indicator'
                className='grid place-content-center'
            >
                <CheckIcon className='size-3.5' aria-hidden='true' />
            </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
    );
}

export { Checkbox };
