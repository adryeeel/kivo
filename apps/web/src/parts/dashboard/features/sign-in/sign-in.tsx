import Link from 'next/link';
import { useRef } from 'react';
import type { RefObject } from 'react';

import { buttonVariants } from '@kivo/ui/primitive/button';
import {
    Popover,
    PopoverTitle,
    PopoverHeader,
    PopoverContent,
    PopoverDescription,
} from '@kivo/ui/primitive/popover';

interface Props {
    open: boolean;
    forSpaces?: boolean;
    anchor: RefObject<HTMLButtonElement | null>;
    onOpenChange: (open: boolean) => void;
    finalFocus: () => HTMLElement | null;
}

export function DashboardSignIn({ open, anchor, forSpaces, finalFocus, onOpenChange }: Props) {
    const link = useRef<HTMLAnchorElement>(null);

    return (
        <Popover open={open} onOpenChange={onOpenChange}>
            <PopoverContent
                anchor={anchor}
                side={forSpaces ? 'bottom' : 'top'}
                align='start'
                sideOffset={8}
                initialFocus={link}
                finalFocus={finalFocus}
            >
                <PopoverHeader>
                    <PopoverTitle>{forSpaces ? 'Manage or create spaces' : 'Account'}</PopoverTitle>
                    <PopoverDescription>
                        {forSpaces
                            ? 'Sign in to create a space or manage the spaces you belong to.'
                            : 'Sign in to manage your account.'}
                    </PopoverDescription>
                </PopoverHeader>
                <Link
                    href='/login'
                    ref={link}
                    className={buttonVariants({ size: 'sm' })}
                    onClick={() => onOpenChange(false)}
                >
                    Go to sign in
                </Link>
            </PopoverContent>
        </Popover>
    );
}
