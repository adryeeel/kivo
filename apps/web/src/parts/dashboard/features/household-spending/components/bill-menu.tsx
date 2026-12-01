import { useRef } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import { InfoIcon, PencilIcon, EllipsisVerticalIcon } from '@kivo/ui/icons/symbols';
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuContent,
} from '@kivo/ui/primitive/dropdown-menu';

type BillMenuAction = (trigger: HTMLButtonElement) => void;

interface Props {
    name: string;
    onDetails: BillMenuAction;
    onEdit?: BillMenuAction;
}

export function BillMenu({ name, onEdit, onDetails }: Props) {
    const trigger = useRef<HTMLButtonElement>(null);
    const pending = useRef<BillMenuAction | null>(null);

    const handleMenuTransition = (open: boolean) => {
        if (open || !trigger.current) return;

        // Open the dialog after menu dismissal finishes so it receives focus.
        const action = pending.current;
        pending.current = null;
        action?.(trigger.current);
    };

    return (
        <DropdownMenu onOpenChangeComplete={handleMenuTransition}>
            <DropdownMenuTrigger
                ref={trigger}
                aria-label={`Actions for ${name}`}
                render={
                    <Button
                        variant='ghost'
                        size='icon-sm'
                        className='text-muted-foreground shrink-0 pointer-coarse:size-11'
                    />
                }
            >
                <EllipsisVerticalIcon aria-hidden='true' />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align='end'
                sideOffset={6}
                className='w-36 [&>[role=menuitem]]:pointer-fine:min-h-9'
            >
                <DropdownMenuItem
                    onClick={() => {
                        pending.current = onDetails;
                    }}
                >
                    <InfoIcon aria-hidden='true' className='text-muted-foreground' />
                    Details
                </DropdownMenuItem>
                {onEdit && (
                    <DropdownMenuItem
                        onClick={() => {
                            pending.current = onEdit;
                        }}
                    >
                        <PencilIcon aria-hidden='true' className='text-muted-foreground' />
                        Edit
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
