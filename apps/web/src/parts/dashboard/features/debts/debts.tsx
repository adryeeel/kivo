import { useRef, useState } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import { Card, CardContent } from '@kivo/ui/primitive/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@kivo/ui/primitive/tabs';
import { Empty, EmptyTitle, EmptyHeader, EmptyDescription } from '@kivo/ui/primitive/empty';
import {
    Dialog,
    DialogClose,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { DashboardData } from '../../helpers/finance';

import { AddDebt } from './components/add-debt';
import { DebtList } from './components/debt-list';
import { useDebtPlan } from './hooks/use-debt-plan';
import { DebtSummary } from './components/debt-summary';
import { PayoffChart } from './components/payoff-chart';
import { PlanControls } from './components/plan-controls';
import { RepaymentSchedule } from './components/repayment-schedule';
import { EstimateAssumptions } from './components/estimate-assumptions';
import { type Debt, type DebtPlan, maxTrackedDebts } from './helpers/debt';

interface Props {
    data: DashboardData;
    onSave: (debt: Debt) => void;
    onPlanChange: (plan: DebtPlan) => void;
}

export function Debts({ data, onSave, onPlanChange }: Props) {
    const [tab, setTab] = useState('accounts');
    const [plannerOpen, setPlannerOpen] = useState(false);
    const [addedDebt, setAddedDebt] = useState('');
    const scheduleTab = useRef<HTMLElement>(null);
    const plannerTrigger = useRef<HTMLButtonElement>(null);
    const planButton = useRef<HTMLButtonElement>(null);
    const planState = useDebtPlan(data, onPlanChange);
    const { total } = planState;
    const currency = data.workspace.currency;

    const openSchedule = () => {
        setTab('schedule');
        scheduleTab.current?.focus();
    };
    const addDebt = (debt: Debt) => {
        onSave(debt);
        setTab('accounts');
        setAddedDebt(debt.balanceMinor > 0 ? debt.name : '');
    };
    const openPlanner = (event: React.MouseEvent<HTMLButtonElement>) => {
        plannerTrigger.current = event.currentTarget;
        setPlannerOpen(true);
    };

    const changePlannerOpen = (open: boolean) => {
        setPlannerOpen(open);
        if (!open) setAddedDebt('');
    };
    const restorePlannerFocus = () =>
        plannerTrigger.current?.isConnected
            ? plannerTrigger.current
            : (planButton.current ?? false);

    return (
        <>
            <Tabs value={tab} onValueChange={setTab} className='flex min-w-0 flex-col gap-5'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                    <TabsList aria-label='Debt views'>
                        <TabsTrigger value='accounts'>Accounts</TabsTrigger>
                        <TabsTrigger ref={scheduleTab} value='schedule'>
                            Schedule
                        </TabsTrigger>
                        <TabsTrigger value='plan'>Payoff plan</TabsTrigger>
                    </TabsList>
                    <div className='flex flex-wrap gap-2'>
                        {total > 0 && (
                            <Button
                                ref={planButton}
                                size='sm'
                                variant='outline'
                                className='pointer-coarse:min-h-11'
                                aria-haspopup='dialog'
                                onClick={openPlanner}
                            >
                                {data.debtPlan.monthlyBudgetMinor > 0
                                    ? 'Edit payoff plan'
                                    : 'Build payoff plan'}
                            </Button>
                        )}
                        <AddDebt
                            currency={currency}
                            disabled={data.debts.length >= maxTrackedDebts}
                            onSave={addDebt}
                        />
                    </div>
                </div>
                <DebtSummary planState={planState} />
                {addedDebt && (
                    <div className='bg-primary/5 border-primary/20 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3'>
                        <p className='min-w-0 text-sm wrap-anywhere'>
                            Review your monthly payoff plan for <strong>{addedDebt}</strong>.
                        </p>
                        <Button
                            size='sm'
                            variant='outline'
                            aria-haspopup='dialog'
                            onClick={openPlanner}
                        >
                            Review payoff plan
                        </Button>
                    </div>
                )}
                <TabsContent value='accounts'>
                    {data.debts.length > 0 ? (
                        <DebtList data={data} planState={planState} onSave={onSave} />
                    ) : (
                        <Card size='sm' variant='outline'>
                            <CardContent>
                                <Empty>
                                    <EmptyHeader>
                                        <EmptyTitle>No debts yet</EmptyTitle>
                                        <EmptyDescription>
                                            Add a personal loan, credit card, or instalment plan.
                                        </EmptyDescription>
                                    </EmptyHeader>
                                </Empty>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>
                <TabsContent value='schedule'>
                    <RepaymentSchedule
                        asOf={data.asOf}
                        debts={data.debts}
                        planState={planState}
                        onEditPlan={openPlanner}
                    />
                </TabsContent>
                <TabsContent
                    value='plan'
                    className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]'
                >
                    <PayoffChart planState={planState} onSchedule={openSchedule} />
                    <EstimateAssumptions />
                    <EstimateAssumptions compact />
                </TabsContent>
            </Tabs>
            <Dialog open={plannerOpen} onOpenChange={changePlannerOpen}>
                <DialogContent className='sm:max-w-lg' finalFocus={restorePlannerFocus}>
                    <DialogHeader>
                        <DialogTitle>Build your payoff plan</DialogTitle>
                        <DialogDescription>
                            Set a monthly amount and repayment order. The estimate updates as you
                            make changes.
                        </DialogDescription>
                    </DialogHeader>
                    <PlanControls currency={currency} planState={planState} />
                    <DialogFooter>
                        <DialogClose render={<Button size='sm' />}>Done</DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
