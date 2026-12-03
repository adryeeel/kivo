import type { Member } from '@/parts/dashboard/helpers/finance';

export function suggestRepayments(members: Member[], balances: Record<string, number>) {
    const positions = members.map(({ id, name }) => ({ id, name, amount: balances[id] }));
    const senders = positions.filter(({ amount }) => amount < 0);
    const recipients = positions.filter(({ amount }) => amount > 0);
    const suggestions: {
        sender: Member['name'];
        recipient: Member['name'];
        amount: number;
        id: string;
    }[] = [];
    let senderIndex = 0;
    let recipientIndex = 0;

    while (senderIndex < senders.length && recipientIndex < recipients.length) {
        const sender = senders[senderIndex];
        const recipient = recipients[recipientIndex];
        const amount = Math.min(-sender.amount, recipient.amount);
        suggestions.push({
            amount,
            sender: sender.name,
            recipient: recipient.name,
            id: `${sender.id}:${recipient.id}`,
        });
        sender.amount += amount;
        recipient.amount -= amount;
        if (sender.amount === 0) senderIndex += 1;
        if (recipient.amount === 0) recipientIndex += 1;
    }

    return suggestions;
}
