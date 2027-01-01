import { it, expect } from 'vitest';
import { mockDashboard } from '@dashboard/preview/mock-data';

import { getBalanceDetails } from '../activity';
import { suggestRepayments } from '../helpers/suggest-repayments';

it('settles every cent across multiple recipients without confusing people who share a name', () => {
    const data = structuredClone(mockDashboard);
    data.members[2].name = 'Alex';
    data.settlements = [];
    data.expenses = [
        {
            ...data.expenses[0],
            payerId: 'alex',
            amountMinor: 125,
            shares: [{ memberId: 'ana', amountMinor: 125 }],
        },
        {
            ...data.expenses[1],
            payerId: 'leo',
            amountMinor: 10,
            shares: [{ memberId: 'ana', amountMinor: 10 }],
        },
        { ...data.expenses[2], splitPending: true },
    ];

    const details = getBalanceDetails(data);
    const plan = suggestRepayments(data.members, details);
    expect(plan.map(({ sender, amount, recipient }) => [sender.id, recipient.id, amount])).toEqual([
        ['ana', 'alex', 125],
        ['ana', 'leo', 10],
    ]);
    expect(details.ana.balance).toBe(-135);
    data.settlements = plan.map(({ sender, amount, recipient }) => ({
        senderId: sender.id,
        status: 'confirmed',
        amountMinor: amount,
        recipientId: recipient.id,
    }));
    expect(suggestRepayments(data.members, getBalanceDetails(data))).toEqual([]);
});
