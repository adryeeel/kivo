import { useRef, useState } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import { Popover, PopoverTitle, PopoverContent, PopoverTrigger } from '@kivo/ui/primitive/popover';
import {
    BellIcon,
    CheckIcon,
    CircleAlertIcon,
    ChevronRightIcon,
    TriangleAlertIcon,
} from '@kivo/ui/icons/symbols';

import type { DashboardNotification } from '@/parts/dashboard/helpers/dashboard-notifications';

export function NotificationBell({ items }: { items: DashboardNotification[] }) {
    const [open, setOpen] = useState(false);
    const reviewing = useRef(false);
    const count = items.length;
    const urgent = items.some(({ overdue }) => overdue);

    return (
        <Popover
            open={open}
            onOpenChange={(next) => {
                if (next) reviewing.current = false;
                setOpen(next);
            }}
        >
            <PopoverTrigger
                render={<Button size='icon' variant='ghost' className='relative' />}
                aria-label={count > 0 ? `Notifications, ${count} pending` : 'Notifications'}
            >
                <BellIcon aria-hidden='true' />
                {count > 0 && (
                    <span
                        aria-hidden='true'
                        className={`ring-background absolute top-0 right-0 inline-flex size-4 items-center justify-center rounded-full text-[10px] leading-none font-semibold tabular-nums ring-2 ${urgent ? 'bg-destructive text-background' : 'bg-primary text-primary-foreground'}`}
                    >
                        {count}
                    </span>
                )}
            </PopoverTrigger>
            <PopoverContent
                align='end'
                sideOffset={8}
                className='w-80 gap-0 p-0'
                finalFocus={() => !reviewing.current}
            >
                <PopoverTitle className='border-b px-4 py-3 font-semibold'>
                    Notifications
                </PopoverTitle>
                {count > 0 ? (
                    <ul className='divide-border divide-y p-1.5'>
                        {items.map(({ title, detail, action, overdue, onReview }) => {
                            const Icon = overdue ? TriangleAlertIcon : CircleAlertIcon;
                            return (
                                <li key={action}>
                                    <Button
                                        variant='ghost'
                                        className='w-full justify-start gap-2.5 px-2.5 py-2.5 text-left whitespace-normal'
                                        aria-label={`${title}. ${detail}. ${action}`}
                                        onClick={() => {
                                            reviewing.current = true;
                                            setOpen(false);
                                            onReview();
                                        }}
                                    >
                                        <Icon
                                            aria-hidden='true'
                                            className={
                                                overdue
                                                    ? 'text-destructive'
                                                    : 'text-amber-700 dark:text-amber-300'
                                            }
                                        />
                                        <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                                            <span>{title}</span>
                                            <span className='text-muted-foreground text-xs tabular-nums'>
                                                {detail}
                                            </span>
                                        </span>
                                        <ChevronRightIcon
                                            className='text-muted-foreground'
                                            aria-hidden='true'
                                        />
                                    </Button>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className='text-muted-foreground flex items-center gap-2 px-4 py-4'>
                        <CheckIcon className='text-primary size-4 shrink-0' aria-hidden='true' />
                        You’re all caught up.
                    </p>
                )}
            </PopoverContent>
        </Popover>
    );
}
