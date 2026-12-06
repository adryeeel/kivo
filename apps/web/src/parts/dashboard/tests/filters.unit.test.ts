import { it, expect } from 'vitest';
import { matchDashboardPath } from '@dashboard/routes';
import { readDashboardFilters } from '@dashboard/filters';

const period = {
    asOf: '2026-11-26',
    months: [{ value: '2026-10' }, { value: '2026-11' }, { value: '2026-12' }],
};

it('restores a supported month and category from an expenses URL', () => {
    expect(
        readDashboardFilters('family', 'expenses', period, {
            month: '2026-12',
            category: 'Home',
        }),
    ).toEqual({
        canonical: true,
        month: '2026-12',
        category: 'Home',
        href: '/family/expenses?month=2026-12&category=Home',
    });
});

it('removes duplicates, explicit defaults, and unsupported filters', () => {
    expect(
        readDashboardFilters('family', 'expenses', period, {
            month: '2026-11',
            search: 'private text',
            category: ['Dining', 'Home'],
        }),
    ).toEqual({
        category: 'all',
        month: '2026-11',
        canonical: false,
        href: '/family/expenses',
    });
    expect(
        readDashboardFilters('personal', 'insights', period, {
            month: '2026-13',
            category: 'Home',
        }).href,
    ).toBe('/personal/insights');
    expect(
        readDashboardFilters('family', 'balances', period, {
            month: '2026-10',
        }).href,
    ).toBe('/family/balances');
});

it('matches only routes available to the selected space', () => {
    expect(matchDashboardPath('/family')).toEqual({ hub: 'family', view: 'overview' });
    expect(matchDashboardPath('/personal')).toEqual({ hub: 'personal', view: 'overview' });
    expect(matchDashboardPath('/family/expenses/extra')).toBeNull();
    expect(matchDashboardPath('/dashboard/family')).toBeNull();
    expect(matchDashboardPath('/personal/savings')).toEqual({
        view: 'savings',
        hub: 'personal',
    });
    expect(matchDashboardPath('/personal/balances')).toBeNull();
    expect(matchDashboardPath('/family/budget')).toBeNull();
    expect(matchDashboardPath('/family/overview')).toBeNull();
    expect(matchDashboardPath('/unknown')).toBeNull();
});
