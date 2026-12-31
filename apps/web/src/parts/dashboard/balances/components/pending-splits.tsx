import { Receipt } from '@dashboard/expenses';
import { formatMoney } from '@dashboard/utils/money';
import type { DashboardData } from '@dashboard/model';

import { ClockIcon } from '@kivo/ui/icons/symbols';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from '@kivo/ui/primitive/accordion';

interface Props {
    data: DashboardData;
    onSplitExpense: (id: string, participants: string[]) => void;
}

export function PendingSplits({ data, onSplitExpense }: Props) {
    const pending = data.expenses.filter((expense) => expense.splitPending);
    if (!pending.length) return null;
    return (
        <Card size='sm' variant='outline' className='gap-2'>
            <CardHeader>
                <CardTitle as='h2' className='flex items-center gap-2'>
                    <ClockIcon aria-hidden='true' className='size-4 text-(--category-utilities)' />
                    Waiting for a split ({pending.length})
                </CardTitle>
                <CardDescription>
                    Choose who shared each expense to include it in balances.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion className='divide-y'>
                    {pending.map((expense) => (
                        <AccordionItem key={expense.id} value={expense.id}>
                            <AccordionTrigger>
                                <span className='flex-1'>{expense.description}</span>
                                <span className='tabular-nums'>
                                    {formatMoney(expense.amountMinor, data.workspace)}
                                </span>
                            </AccordionTrigger>
                            <AccordionContent className='max-w-lg'>
                                <Receipt
                                    data={data}
                                    expense={expense}
                                    onSplitExpense={onSplitExpense}
                                />
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
        </Card>
    );
}
