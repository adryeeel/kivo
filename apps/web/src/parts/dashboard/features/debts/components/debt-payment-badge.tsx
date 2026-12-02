import { Badge } from '@kivo/ui/primitive/badge';
import { CheckIcon, CircleAlertIcon, TriangleAlertIcon } from '@kivo/ui/icons/symbols';

export const debtPaymentStatuses = {
    upcoming: { icon: null, label: 'Upcoming', tone: 'text-muted-foreground' },
    paid: { label: 'Paid', icon: CheckIcon, tone: `border-transparent bg-primary/8 text-primary` },
    overdue: {
        label: 'Overdue',
        icon: TriangleAlertIcon,
        tone: 'border-transparent bg-destructive/10 text-destructive',
    },
    due: {
        label: 'Due',
        icon: CircleAlertIcon,
        tone: 'border-transparent bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200',
    },
} as const;

export function DebtPaymentBadge({ status }: { status: keyof typeof debtPaymentStatuses }) {
    const { tone, label, icon: Icon } = debtPaymentStatuses[status];

    return (
        <Badge variant='outline' className={`gap-1 px-1.5 ${tone}`}>
            {Icon && <Icon aria-hidden='true' />}
            {label}
        </Badge>
    );
}
