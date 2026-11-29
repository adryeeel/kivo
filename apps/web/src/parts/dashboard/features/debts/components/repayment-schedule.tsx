import { Button } from '@kivo/ui/primitive/button';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { useDebtPlan } from '../hooks/use-debt-plan';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    planState: ReturnType<typeof useDebtPlan>;
}

export function RepaymentSchedule({ open, planState, onOpenChange }: Props) {
    const { money, projection, monthLabel, schedulePage, setSchedulePage } = planState;
    const previousPage = () => setSchedulePage((current) => current - 1);
    const nextPage = () => setSchedulePage((current) => current + 1);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Monthly repayment schedule</DialogTitle>
                    <DialogDescription>
                        Estimated payments from {monthLabel(1)}. Principal reduces the balance;
                        interest is the cost of borrowing.
                    </DialogDescription>
                </DialogHeader>
                <ol className='divide-y'>
                    {projection?.months
                        .slice(schedulePage * 12, (schedulePage + 1) * 12)
                        .map((month) => (
                            <li key={month.month} className='flex flex-col gap-3 py-4 first:pt-0'>
                                <h3 className='text-sm font-medium'>{monthLabel(month.month)}</h3>
                                <dl className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,6rem),1fr))] gap-3 text-sm'>
                                    {(
                                        [
                                            ['Payment', month.paymentMinor],
                                            ['Principal', month.paymentMinor - month.interestMinor],
                                            ['Interest', month.interestMinor],
                                            ['Remaining', month.balanceMinor],
                                        ] as const
                                    ).map(([label, amount]) => (
                                        <div key={label} className='flex flex-col gap-1'>
                                            <dt className='text-muted-foreground'>{label}</dt>
                                            <dd className='font-medium tabular-nums'>
                                                {money(amount)}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </li>
                        ))}
                </ol>
                <DialogFooter>
                    <Button
                        size='sm'
                        variant='outline'
                        disabled={schedulePage === 0}
                        onClick={previousPage}
                    >
                        Previous 12 months
                    </Button>
                    <Button
                        size='sm'
                        variant='outline'
                        disabled={(schedulePage + 1) * 12 >= (projection?.months.length ?? 0)}
                        onClick={nextPage}
                    >
                        Next 12 months
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
