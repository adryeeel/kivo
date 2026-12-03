import { useState } from 'react';
import type { DashboardData } from '@dashboard/finance';
import type { Debt } from '@dashboard/debts/helpers/debt';
import type { useDebtPlan } from '@dashboard/debts/hooks/use-debt-plan';
import { monthlyInterest, maxTrackedDebts } from '@dashboard/debts/helpers/debt';

import { Button } from '@kivo/ui/primitive/button';
import { PencilIcon, LandmarkIcon, CreditCardIcon } from '@kivo/ui/icons/symbols';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import { DebtEditor } from './debt-editor';

interface Props {
    data: DashboardData;
    planState: ReturnType<typeof useDebtPlan>;
    onSave: (debt: Debt) => void;
}

export function DebtList({ data, onSave, planState }: Props) {
    const [editing, setEditing] = useState<Debt>();
    const [editorOpen, setEditorOpen] = useState(false);
    const { ready, money, nextUnpaid, monthLabel } = planState;

    return (
        <>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <div className='flex flex-col gap-1'>
                        <CardTitle as='h2'>Your debts</CardTitle>
                        <CardDescription>
                            Current balances from your statements, separate from family settlements.
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <ul className='divide-y'>
                        {data.debts.map((debt) => {
                            const Icon =
                                debt.kind === 'credit-card' ? CreditCardIcon : LandmarkIcon;
                            const allocation = nextUnpaid?.payments.find(
                                (item) => item.debtId === debt.id,
                            );
                            const editDebt = () => {
                                setEditing(debt);
                                setEditorOpen(true);
                            };

                            return (
                                <li
                                    key={debt.id}
                                    className='flex flex-col gap-4 py-4 first:pt-0 last:pb-0'
                                >
                                    <div className='flex min-w-0 items-start gap-3'>
                                        <span className='bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg'>
                                            <Icon className='size-4' aria-hidden='true' />
                                        </span>
                                        <div className='flex min-w-0 flex-1 flex-col gap-1'>
                                            <h3 className='text-sm font-medium'>{debt.name}</h3>
                                            <p className='text-muted-foreground text-sm'>
                                                {debt.kind === 'credit-card'
                                                    ? 'Credit card'
                                                    : debt.kind === 'loan'
                                                      ? 'Personal loan'
                                                      : 'Instalment plan'}{' '}
                                                · {debt.annualRateBps / 100}% annual interest
                                            </p>
                                        </div>
                                        <Button
                                            size='icon-sm'
                                            variant='ghost'
                                            aria-label={`Update ${debt.name}`}
                                            onClick={editDebt}
                                        >
                                            <PencilIcon aria-hidden='true' />
                                        </Button>
                                    </div>
                                    <dl className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-4 sm:pl-12'>
                                        <div className='flex flex-col gap-1'>
                                            <dt className='text-muted-foreground text-sm'>
                                                Outstanding
                                            </dt>
                                            <dd className='font-heading text-xl font-semibold tabular-nums'>
                                                {money(debt.balanceMinor)}
                                            </dd>
                                        </div>
                                        <div className='flex flex-col gap-1'>
                                            <dt className='text-muted-foreground text-sm'>
                                                Monthly minimum
                                            </dt>
                                            <dd className='text-sm font-medium tabular-nums'>
                                                {debt.balanceMinor > 0
                                                    ? money(
                                                          Math.min(
                                                              debt.minimumPaymentMinor,
                                                              debt.balanceMinor +
                                                                  monthlyInterest(
                                                                      debt.balanceMinor,
                                                                      debt.annualRateBps,
                                                                  ),
                                                          ),
                                                      )
                                                    : 'Paid off'}
                                            </dd>
                                        </div>
                                        <div className='flex flex-col gap-1'>
                                            <dt className='text-muted-foreground text-sm'>
                                                {nextUnpaid
                                                    ? `Plan · ${monthLabel(nextUnpaid.month, 'short')}`
                                                    : 'Planned payment'}
                                            </dt>
                                            <dd className='text-sm font-medium tabular-nums'>
                                                {ready && allocation
                                                    ? money(allocation.paymentMinor)
                                                    : '—'}
                                            </dd>
                                        </div>
                                    </dl>
                                    {debt.balanceMinor > 0 &&
                                        debt.minimumPaymentMinor <=
                                            monthlyInterest(
                                                debt.balanceMinor,
                                                debt.annualRateBps,
                                            ) && (
                                            <p className='text-destructive text-sm leading-6'>
                                                The minimum alone does not reduce this balance under
                                                the estimate.
                                            </p>
                                        )}
                                </li>
                            );
                        })}
                    </ul>
                    {data.debts.length >= maxTrackedDebts && (
                        <p className='text-muted-foreground mt-4 text-sm'>
                            The preview supports up to {maxTrackedDebts} tracked debts.
                        </p>
                    )}
                </CardContent>
            </Card>
            <DebtEditor
                key={editing?.id ?? 'new'}
                debt={editing}
                currency={data.workspace.currency}
                open={editorOpen}
                onOpenChange={setEditorOpen}
                onSave={onSave}
            />
        </>
    );
}
