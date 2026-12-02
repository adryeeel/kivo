'use client';

import { ViewHeader } from './features/toolbar';
import { DashboardView } from './dashboard-view';
import { DashboardLayout } from './features/layout';
import { useDashboard } from './hooks/use-dashboard';
import type { DashboardSnapshot } from './helpers/finance';

interface Props {
    initialData: DashboardSnapshot;
}

export function Dashboard({ initialData }: Props) {
    const dashboard = useDashboard(initialData);

    return (
        <DashboardLayout
            hub={dashboard.hub}
            view={dashboard.view}
            spaces={dashboard.spaces}
            notifications={dashboard.notifications}
            onNavigate={dashboard.navigateHub}
            onReset={dashboard.reset}
        >
            <ViewHeader
                data={dashboard.data}
                view={dashboard.view}
                month={dashboard.month}
                onMonthChange={dashboard.changeMonth}
                onSaveExpense={dashboard.saveExpense}
                onSaveGoal={dashboard.saveGoal}
                onSaveIncome={dashboard.saveIncome}
            />
            <output
                aria-live='polite'
                className={dashboard.notice ? 'text-primary text-sm leading-6' : 'sr-only'}
            >
                {dashboard.notice}
            </output>
            <DashboardView dashboard={dashboard} />
        </DashboardLayout>
    );
}
