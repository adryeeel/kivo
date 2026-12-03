'use client';

import { ViewHeader } from '@/parts/dashboard/features/toolbar';
import { DashboardLayout } from '@/parts/dashboard/features/layout';
import { useDashboard } from '@/parts/dashboard/hooks/use-dashboard';
import type { DashboardSnapshot } from '@/parts/dashboard/helpers/finance';

import { DashboardView } from './dashboard-view';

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
