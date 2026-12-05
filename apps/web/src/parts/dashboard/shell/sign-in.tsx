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
    anchor: RefObject<HTMLButtonElement | null>;
    onOpenChange: (open: boolean) => void;
    finalFocus: () => HTMLElement | null;
}

export function DashboardSignIn({ open, anchor, finalFocus, onOpenChange }: Props) {
    const link = useRef<HTMLAnchorElement>(null);

    return (
        <Popover open={open} onOpenChange={onOpenChange}>
            <PopoverContent
                anchor={anchor}
                side='bottom'
                align='start'
                sideOffset={8}
                initialFocus={link}
                finalFocus={finalFocus}
            >
                <PopoverHeader>
                    <PopoverTitle>Manage or create spaces</PopoverTitle>
                    <PopoverDescription>
                        Sign in to create a space or manage the spaces you belong to.
                    </PopoverDescription>
                </PopoverHeader>
                <Link
                    href='/auth/signin'
                    ref={link}
                    className={buttonVariants()}
                    onClick={() => onOpenChange(false)}
                >
                    Go to sign in
                </Link>
            </PopoverContent>
        </Popover>
    );
}
