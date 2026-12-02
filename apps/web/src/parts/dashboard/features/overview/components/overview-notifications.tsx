import { Button } from '@kivo/ui/primitive/button';
import { Card, CardTitle, CardHeader, CardContent } from '@kivo/ui/primitive/card';
import { BellIcon, CheckIcon, CircleAlertIcon, TriangleAlertIcon } from '@kivo/ui/icons/symbols';

export interface OverviewNotification {
    title: string;
    detail: string;
    action: string;
    overdue: boolean;
    onReview: () => void;
}

export function OverviewNotifications({ items }: { items: OverviewNotification[] }) {
    return (
        <section aria-label='Notifications'>
            <Card size='sm' variant='outline' className='gap-3'>
                <CardHeader>
                    <CardTitle as='h2' className='flex items-center gap-2'>
                        <BellIcon className='text-muted-foreground size-4' aria-hidden='true' />
                        Notifications
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {items.length > 0 ? (
                        <ul className='divide-border divide-y'>
                            {items.map(({ title, detail, action, overdue, onReview }) => {
                                const Icon = overdue ? TriangleAlertIcon : CircleAlertIcon;
                                return (
                                    <li
                                        key={action}
                                        className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 first:pt-0 last:pb-0'
                                    >
                                        <div className='flex min-w-0 items-start gap-2'>
                                            <Icon
                                                aria-hidden='true'
                                                className={`mt-0.5 size-4 shrink-0 ${overdue ? 'text-destructive' : 'text-amber-700 dark:text-amber-300'}`}
                                            />
                                            <div>
                                                <p className='font-medium'>{title}</p>
                                                <p className='text-muted-foreground text-xs tabular-nums'>
                                                    {detail}
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            variant='ghost'
                                            className='-mr-2 ml-auto'
                                            onClick={onReview}
                                        >
                                            {action}
                                        </Button>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className='text-muted-foreground flex items-center gap-2'>
                            <CheckIcon
                                className='text-primary size-4 shrink-0'
                                aria-hidden='true'
                            />
                            You’re all caught up.
                        </p>
                    )}
                </CardContent>
            </Card>
        </section>
    );
}
