import type { Member } from '@dashboard/model';

import type { BalanceDetail } from '../activity';

export interface Repayment {
    sender: Member;
    recipient: Member;
    amount: number;
}

export function suggestRepayments(members: Member[], details: Record<string, BalanceDetail>) {
    const positions = members.map((member) => ({ member, amount: details[member.id].balance }));
    const senders = positions.filter(({ amount }) => amount < 0);
    const recipients = positions.filter(({ amount }) => amount > 0);
    const suggestions: Repayment[] = [];
    let senderIndex = 0;
    let recipientIndex = 0;

    while (senderIndex < senders.length && recipientIndex < recipients.length) {
        const sender = senders[senderIndex];
        const recipient = recipients[recipientIndex];
        const amount = Math.min(-sender.amount, recipient.amount);
        suggestions.push({ amount, sender: sender.member, recipient: recipient.member });
        sender.amount += amount;
        recipient.amount -= amount;
        if (sender.amount === 0) senderIndex += 1;
        if (recipient.amount === 0) recipientIndex += 1;
    }

    return suggestions;
}
