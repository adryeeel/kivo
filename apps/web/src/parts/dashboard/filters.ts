import type { Hub } from './helpers/finance';
import { type View, destination, dashboardHref } from './routes';
import { categories, type Category, type DashboardData } from './helpers/finance';

export type DashboardQuery = Record<string, string | string[] | undefined>;
export type DashboardPeriod = Pick<DashboardData, 'months' | 'asOf'>;

export function dashboardDefaultMonth(period: DashboardPeriod) {
    return period.asOf.slice(0, 7);
}

function isCategory(value: unknown): value is Category {
    return categories.some((category) => category === value);
}

export function readDashboardFilters(
    hub: Hub,
    view: View,
    period: DashboardPeriod,
    query: DashboardQuery,
) {
    const defaultMonth = dashboardDefaultMonth(period);
    const month =
        destination(view).month &&
        typeof query.month === 'string' &&
        period.months.some(({ value }) => value === query.month)
            ? query.month
            : defaultMonth;
    const category: Category | 'all' =
        view === 'expenses' && isCategory(query.category) ? query.category : 'all';
    const explicitMonth = month === defaultMonth ? undefined : month;
    const explicitCategory = category === 'all' ? undefined : category;
    const canonical = Object.entries(query).every(
        ([key, value]) =>
            value === undefined ||
            (key === 'month' && value === explicitMonth) ||
            (key === 'category' && value === explicitCategory),
    );
    return {
        month,
        category,
        canonical,
        href: dashboardHref(hub, view, explicitMonth, category),
    };
}
