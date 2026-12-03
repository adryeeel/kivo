'use client';

import type { ReactNode } from 'react';
import type { Hub } from '@dashboard/finance';
import { matchDashboardPath } from '@dashboard/routes';
import { DashboardNavigationContext } from '@dashboard/navigation';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
    type DashboardQuery,
    readDashboardFilters,
    type DashboardPeriod,
    dashboardDefaultMonth,
} from '@dashboard/filters';

import { DashboardFrame } from './frame';

export function DashboardShell({
    periods,
    children,
}: {
    periods: Record<Hub, DashboardPeriod>;
    children: ReactNode;
}) {
    const route = matchDashboardPath(usePathname());
    if (!route) return children;

    return (
        <DashboardRouteShell hub={route.hub} view={route.view} period={periods[route.hub]}>
            {children}
        </DashboardRouteShell>
    );
}

function DashboardRouteShell({
    hub,
    view,
    period,
    children,
}: NonNullable<ReturnType<typeof matchDashboardPath>> & {
    period: DashboardPeriod;
    children: ReactNode;
}) {
    const search = useSearchParams();
    const router = useRouter();
    const query: DashboardQuery = {};
    for (const key of ['month', 'category']) {
        const values = search.getAll(key);
        query[key] = values.length > 1 ? values : values[0];
    }
    const { month } = readDashboardFilters(hub, view, period, query);

    return (
        <DashboardNavigationContext.Provider
            value={{
                hub,
                view,
                month,
                push: (href) => router.push(href),
                replace: (href) => router.replace(href),
                defaultMonth: dashboardDefaultMonth(period),
            }}
        >
            <DashboardFrame>{children}</DashboardFrame>
        </DashboardNavigationContext.Provider>
    );
}
