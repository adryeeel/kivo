import { it, vi, expect } from 'vitest';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { getDashboardNotifications } from '@dashboard/notifications/items';

it('includes the outstanding household bill amount for the selected month', () => {
    const data = structuredClone(mockDashboard);
    data.expenses = data.expenses.filter(({ bill }) => bill?.id !== 'electricity');
    const navigate = vi.fn<(view: string) => void>();
    const [item, ...otherItems] = getDashboardNotifications({
        data,
        navigate,
        month: '2026-11',
        reviewPayment: () => {},
    });

    expect(otherItems).toEqual([]);
    expect(item.title).toBe('Overdue household bills');
    expect(item.detail).toBe('November 2026 · €90 still to pay');
    item.onReview();
    expect(navigate).toHaveBeenCalledWith('expenses');
});
