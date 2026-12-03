import { Avatar, AvatarImage, AvatarGroup, AvatarFallback } from '@kivo/ui/primitive/avatar';

import type { Member, Expense } from '@/parts/dashboard/helpers/finance';

interface Props {
    expense: Expense;
    members: Member[];
}

export function ExpenseMemberAvatar({ title, member }: { member?: Member; title?: string }) {
    return (
        <Avatar size='sm' title={title} aria-hidden='true'>
            {member && <AvatarImage src={member.avatar} alt='' />}
            <AvatarFallback>{member?.name.slice(0, 1) ?? '?'}</AvatarFallback>
        </Avatar>
    );
}

export function ExpensePeople({ expense, members }: Props) {
    const payer = members.find((member) => member.id === expense.payerId);
    const splitMembers =
        expense.shares.length > 1
            ? members.filter(
                  (member) =>
                      member.id !== expense.payerId &&
                      expense.shares.some((share) => share.memberId === member.id),
              )
            : [];
    const payerLabel = payer ? `Paid by ${payer.name}` : 'Unknown payer';
    const splitNames = splitMembers.map((member) => member.name).join(', ');
    const label = splitNames ? `${payerLabel}. Split with ${splitNames}` : payerLabel;

    return (
        <figure aria-label={label} className='w-fit max-w-full'>
            <AvatarGroup
                aria-hidden='true'
                className='*:data-[slot=avatar]:ring-card flex-wrap gap-y-1'
            >
                <ExpenseMemberAvatar member={payer} title={payerLabel} />
                {splitMembers.map((member) => (
                    <ExpenseMemberAvatar
                        key={member.id}
                        member={member}
                        title={`Split with ${member.name}`}
                    />
                ))}
            </AvatarGroup>
        </figure>
    );
}
