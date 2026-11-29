import { useState } from 'react';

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
    const [assumptionsOpen, setAssumptionsOpen] = useState(false);
    const planState = useDebtPlan(data, onPlanChange);
    const { total } = planState;
    const openSchedule = () => setScheduleOpen(true);
    const openAssumptions = () => setAssumptionsOpen(true);

    return (
        <>
            <div className='flex min-w-0 flex-col gap-5'>
                {total > 0 ? (
                    <>
                        <DebtSummary planState={planState} />
                        <div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]'>
                            <PlanControls planState={planState} />
                            <PayoffChart
                                data={data}
                                planState={planState}
                                onSchedule={openSchedule}
                                onAssumptions={openAssumptions}
                            />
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
                    from expense budgets; Kivo has not checked it against your income.{' '}
                    <button
                        type='button'
                        className='text-foreground focus-visible:outline-ring underline underline-offset-4'
                        onClick={openAssumptions}
                    >
                        Review assumptions
                    </button>
                    .
                </p>
            </div>
            <EstimateAssumptions open={assumptionsOpen} onOpenChange={setAssumptionsOpen} />
            <RepaymentSchedule
                open={scheduleOpen}
                onOpenChange={setScheduleOpen}
                planState={planState}
            />
        </>
    );
}
