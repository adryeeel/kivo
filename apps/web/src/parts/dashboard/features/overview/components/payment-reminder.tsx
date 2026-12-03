import { useId } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import {
    CheckIcon,
    CircleAlertIcon,
    ChevronRightIcon,
    CalendarDaysIcon,
    TriangleAlertIcon,
} from '@kivo/ui/icons/symbols';

const styles = {
    paid: { icon: CheckIcon, tone: 'text-primary' },
    overdue: { icon: TriangleAlertIcon, tone: 'text-destructive' },
    upcoming: { icon: CalendarDaysIcon, tone: 'text-muted-foreground' },
    due: { icon: CircleAlertIcon, tone: 'text-amber-700 dark:text-amber-300' },
};

export function PaymentReminder({
    title,
    detail,
    status,
    amount,
    review,
}: {
    title: string;
    detail: string;
    status: keyof typeof styles;
    amount?: string;
    review?: { label: string; onClick: () => void };
}) {
    const detailId = useId();
    const { tone, icon: Icon } = styles[status];
    const content = (
        <>
            <Icon className={`size-4 shrink-0 ${tone}`} aria-hidden='true' />
            <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                <span className={`leading-snug font-medium ${tone}`}>{title}</span>
                <span
                    id={detailId}
                    className='text-muted-foreground text-xs leading-snug wrap-anywhere'
                >
                    {detail}
                </span>
            </span>
            {amount && (
                <span className='font-heading text-base leading-none font-semibold whitespace-nowrap tabular-nums'>
                    {amount}
                </span>
            )}
        </>
    );

    return (
        <div role='note' className='flex flex-col border-t pt-2'>
            {review ? (
                <Button
                    variant='ghost'
                    className='-mx-2 justify-start gap-2 border-0 px-2 py-2 text-left whitespace-normal'
                    aria-label={`${title}. ${review.label}${amount ? `. ${amount}` : ''}`}
                    aria-describedby={detailId}
                    onClick={review.onClick}
                >
                    {content}
                    {/* Crop the empty space around the chevron so its stroke aligns with the divider. */}
                    <ChevronRightIcon
                        className='text-muted-foreground size-4 w-1.5'
                        viewBox='8 0 9 24'
                        aria-hidden='true'
                    />
                </Button>
            ) : (
                <div className='flex items-center gap-2 py-2'>{content}</div>
            )}
        </div>
    );
}
