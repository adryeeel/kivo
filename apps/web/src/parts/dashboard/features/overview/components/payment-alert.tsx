import { Alert, AlertTitle, AlertDescription } from '@kivo/ui/primitive/alert';
import {
    CheckIcon,
    CircleAlertIcon,
    CalendarDaysIcon,
    TriangleAlertIcon,
} from '@kivo/ui/icons/symbols';

const styles = {
    upcoming: {
        icon: CalendarDaysIcon,
        tone: 'border-border bg-muted/40',
    },
    paid: {
        icon: CheckIcon,
        tone: 'border-primary/20 bg-primary/8 text-primary',
    },
    overdue: {
        icon: TriangleAlertIcon,
        tone: 'border-destructive/25 bg-destructive/8 text-destructive',
    },
    due: {
        icon: CircleAlertIcon,
        tone: 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-400/25 dark:bg-amber-400/12 dark:text-amber-100',
    },
};

export function PaymentAlert({
    title,
    status,
    detail,
    amount,
}: {
    status: keyof typeof styles;
    title: string;
    detail: string;
    amount?: string;
}) {
    const { tone, icon: Icon } = styles[status];

    return (
        <Alert
            role='note'
            className={`grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 px-3 py-3 ${tone}`}
        >
            <span className='bg-card/70 grid size-8 place-items-center rounded-full'>
                <Icon className='size-4' aria-hidden='true' />
            </span>
            <div className='min-w-0'>
                <AlertTitle className='leading-snug'>{title}</AlertTitle>
                <AlertDescription className='mt-0.5 leading-snug'>{detail}</AlertDescription>
            </div>
            {amount && (
                <span className='font-heading text-base leading-none font-semibold whitespace-nowrap tabular-nums'>
                    {amount}
                </span>
            )}
        </Alert>
    );
}
