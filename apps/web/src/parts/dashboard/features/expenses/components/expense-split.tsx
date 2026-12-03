import { FieldDescription } from '@kivo/ui/primitive/field';

import { formatMoney } from '@/parts/dashboard/helpers/finance';
import type { Expense, DashboardData } from '@/parts/dashboard/helpers/finance';

interface Props {
    data: DashboardData;
    shares: Expense['shares'];
}

export function ExpenseSplit({ data, shares }: Props) {
    const isPersonal = data.workspace.kind === 'personal';

    return (
        <>
            {isPersonal ? (
                <FieldDescription>
                    This expense stays in your personal workspace and won’t appear in the family
                    ledger.
                </FieldDescription>
            ) : (
                <fieldset className='bg-muted flex min-w-0 flex-col gap-3 rounded-2xl p-4'>
                    <legend className='sr-only'>Equal split between all family members</legend>
                    <p className='text-sm font-medium'>Split equally with everyone</p>
                    <dl className='flex flex-col gap-2 text-sm'>
                        {data.members.map((member) => (
                            <div key={member.id} className='flex flex-wrap justify-between gap-3'>
                                <dt className='text-muted-foreground'>
                                    {member.name}
                                    {member.id === data.currentMemberId ? ' (you)' : ''}
                                </dt>
                                <dd className='tabular-nums'>
                                    {formatMoney(
                                        shares.find((share) => share.memberId === member.id)
                                            ?.amountMinor ?? 0,
                                        data.workspace,
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </fieldset>
            )}
        </>
    );
}
