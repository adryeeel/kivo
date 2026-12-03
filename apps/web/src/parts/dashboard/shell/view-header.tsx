import type { ReactNode } from 'react';
import { destination } from '@dashboard/routes';
import { useDashboardNavigation } from '@dashboard/navigation';
import { formatMonth, type DashboardData } from '@dashboard/finance';

import { SelectMenu } from '@kivo/ui/primitive/select';
import { CalendarDaysIcon } from '@kivo/ui/icons/symbols';

export function ViewHeader({
    data,
    month,
    title,
    actions,
    description,
}: {
    data: Pick<DashboardData, 'months' | 'workspace'>;
    month: string;
    title?: string;
    description: string;
    actions?: ReactNode;
}) {
    const { view, href, push } = useDashboardNavigation();

    return (
        <div className='flex flex-wrap items-center justify-between gap-5'>
            <div className='flex flex-col gap-1.5'>
                <h1 className='font-heading text-2xl font-semibold tracking-tight'>
                    {title ?? destination(view).label}
                </h1>
                <p
                    className={
                        view === 'overview'
                            ? 'text-muted-foreground hidden text-sm leading-6 sm:block'
                            : 'text-muted-foreground text-sm leading-6'
                    }
                >
                    {description}
                </p>
            </div>
            <div className='flex max-w-full min-w-0 flex-wrap items-center gap-2 pointer-coarse:[&>button[aria-haspopup=dialog]]:min-h-11'>
                {destination(view).month && (
                    <SelectMenu
                        value={month}
                        onValueChange={(value) => {
                            if (value && value !== month) push(href(view, { month: value }));
                        }}
                        items={data.months.map(({ value }) => ({
                            value,
                            label: formatMonth(value, data.workspace.locale),
                        }))}
                        trigger={{
                            size: 'sm',
                            className: 'max-w-full',
                            'aria-label': 'Select month',
                        }}
                        icon={<CalendarDaysIcon aria-hidden='true' />}
                    />
                )}
                {actions}
            </div>
        </div>
    );
}
