import { useRef, useState } from 'react';

import { Card, CardContent } from '@kivo/ui/primitive/card';
import { Empty, EmptyTitle, EmptyHeader, EmptyDescription } from '@kivo/ui/primitive/empty';

import type { DashboardData } from '../../helpers/finance';

import { DebtList } from './components/debt-list';
import { useDebtPlan } from './hooks/use-debt-plan';
import type { Debt, DebtPlan } from './helpers/debt';
import { DebtSummary } from './components/debt-summary';
import { PayoffChart } from './components/payoff-chart';
import { PlanControls } from './components/plan-controls';
import { RepaymentSchedule } from './components/repayment-schedule';
import { EstimateAssumptions } from './components/estimate-assumptions';

interface Props {
    data: DashboardData;
    onSave: (debt: Debt) => void;
    onPlanChange: (plan: DebtPlan) => void;
}

export function Debts({ data, onSave, onPlanChange }: Props) {
    const [scheduleOpen, setScheduleOpen] = useState(false);
    const scheduleTrigger = useRef<HTMLButtonElement>(null);
    const planState = useDebtPlan(data, onPlanChange);
    const { total, ready } = planState;
    const openSchedule = (event: React.MouseEvent<HTMLButtonElement>) => {
        scheduleTrigger.current = event.currentTarget;
        planState.setSchedulePage(0);
        setScheduleOpen(true);
    };

    return (
        <>
            <div className='flex min-w-0 flex-col gap-5'>
                {total > 0 ? (
                    <>
                        <DebtSummary planState={planState} />
                        <div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]'>
                            <div className='flex min-w-0 flex-col gap-5 xl:col-start-2 xl:row-start-1'>
                                <PlanControls
                                    currency={data.workspace.currency}
                                    planState={planState}
                                />
                                <EstimateAssumptions />
                            </div>
                            <PayoffChart planState={planState} onSchedule={openSchedule} />
                            <EstimateAssumptions compact />
                        </div>
                    </>
                ) : (
                    <Card size='sm' variant='outline'>
                        <CardContent>
                            <Empty>
                                <EmptyHeader>
                                    <EmptyTitle>
                                        {data.debts.length > 0
                                            ? 'All tracked debts are paid off'
                                            : 'A clearer view of what you owe'}
                                    </EmptyTitle>
                                    <EmptyDescription>
                                        Add a personal loan, credit card, or instalment plan to
                                        estimate a way to debt-free.
                                    </EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        </CardContent>
                    </Card>
                )}
                <DebtList data={data} planState={planState} onSave={onSave} />
                <p className='text-muted-foreground text-sm leading-6'>
                    Planning estimates, not lender statements. Your monthly commitment is separate
                    from expense budgets. Kivo has not checked it against your income.
                </p>
            </div>
            {ready && (
                <RepaymentSchedule
                    open={scheduleOpen}
                    debts={data.debts}
                    onOpenChange={setScheduleOpen}
                    returnFocus={scheduleTrigger}
                    planState={planState}
                />
            )}
        </>
    );
}
