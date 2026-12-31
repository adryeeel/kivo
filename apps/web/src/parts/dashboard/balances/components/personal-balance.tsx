import { useState } from 'react';
import { formatMoney } from '@dashboard/utils/money';
import type { DashboardData } from '@dashboard/model';

import { Button } from '@kivo/ui/primitive/button';
import { Card, CardTitle } from '@kivo/ui/primitive/card';
import { Avatar, AvatarImage, AvatarFallback } from '@kivo/ui/primitive/avatar';
import {
    CopyIcon,
    CheckIcon,
    ArrowUpRightIcon,
    ArrowDownLeftIcon,
    ArrowRightLeftIcon,
} from '@kivo/ui/icons/symbols';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogTrigger,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { Repayment } from '../helpers/suggest-repayments';

import styles from './personal-balance.module.css';

interface Props {
    amount: number;
    data: DashboardData;
    plan: Repayment[];
}

export function PersonalBalance({ data, plan, amount }: Props) {
    const { workspace, currentMemberId } = data;
    const contacts = plan.flatMap(({ sender, recipient }) => {
        if (recipient.id === currentMemberId) return [sender];
        if (sender.id === currentMemberId) return [recipient];
        return [];
    });
    const names = new Intl.ListFormat(workspace.locale).format(contacts.map(({ name }) => name));
    const total = formatMoney(Math.abs(amount), workspace);
    const Icon = amount > 0 ? ArrowDownLeftIcon : amount < 0 ? ArrowUpRightIcon : CheckIcon;
    return (
        <Card
            variant='outline'
            className={styles.summary}
            data-long={total.length > 7 || undefined}
        >
            <div className='flex flex-col gap-2'>
                <CardTitle as='h2' className='flex items-center gap-2 text-base font-semibold'>
                    <span className='flex size-7 items-center justify-center rounded-full bg-white/15'>
                        <Icon className='size-4' aria-hidden='true' />
                    </span>
                    {amount > 0 ? 'You’re owed' : amount < 0 ? 'You owe' : 'Your balance'}
                </CardTitle>
                {amount === 0 ? (
                    <>
                        <p className='font-heading text-3xl font-bold tracking-tight'>
                            {plan.length ? 'You’re settled up' : 'Everyone is settled up'}
                        </p>
                        <p>You don’t owe or need to collect any money.</p>
                    </>
                ) : (
                    <>
                        <p className='font-heading text-4xl font-bold tracking-[-0.04em] wrap-anywhere tabular-nums sm:text-5xl'>
                            {total}
                        </p>
                        <p className='flex items-center gap-2 font-medium wrap-anywhere'>
                            {contacts.length === 1 && (
                                <Avatar size='sm' aria-hidden='true'>
                                    <AvatarImage src={contacts[0].avatar} alt='' />
                                    <AvatarFallback className='text-foreground'>
                                        {contacts[0].name[0]}
                                    </AvatarFallback>
                                </Avatar>
                            )}
                            {amount > 0 ? 'From' : 'To'} {names}
                        </p>
                    </>
                )}
            </div>
            {plan.length > 0 && (
                <Dialog>
                    <DialogTrigger
                        render={
                            <Button className='max-w-full self-start bg-white whitespace-normal text-[#064c3d] shadow-none hover:bg-white/90 focus-visible:ring-white pointer-coarse:min-h-11' />
                        }
                    >
                        <ArrowRightLeftIcon aria-hidden='true' />
                        View repayment plan
                    </DialogTrigger>
                    <DialogContent>
                        <RepaymentPlan data={data} plan={plan} />
                    </DialogContent>
                </Dialog>
            )}
        </Card>
    );
}

function RepaymentPlan({ data, plan }: Pick<Props, 'data' | 'plan'>) {
    const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle');
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const text = plan
        .map(
            ({ sender, amount, recipient }) =>
                `${sender.name} pays ${recipient.name} ${money(amount)}`,
        )
        .join('\n');
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopyState('copied');
        } catch {
            setCopyState('manual');
        }
    };
    return (
        <>
            <DialogHeader>
                <DialogTitle>Repayment plan</DialogTitle>
                <DialogDescription>
                    These payments would settle the whole family’s balances. Make payments outside
                    Kivo.
                </DialogDescription>
            </DialogHeader>
            <section aria-label='Suggested repayments'>
                <ul className='bg-muted/60 divide-y rounded-xl px-4'>
                    {plan.map(({ sender, amount, recipient }) => (
                        <li
                            key={`${sender.id}:${recipient.id}`}
                            className='flex flex-wrap items-center justify-between gap-2 py-4'
                        >
                            <span className='font-medium'>
                                {sender.name} pays {recipient.name}
                            </span>
                            <strong className='font-heading text-lg tabular-nums'>
                                {money(amount)}
                            </strong>
                        </li>
                    ))}
                </ul>
            </section>
            {copyState === 'manual' && (
                <label className='grid gap-2'>
                    Select and copy the plan below.
                    <textarea
                        readOnly
                        value={text}
                        onFocus={(event) => event.target.select()}
                        className='border-input rounded-lg border p-2'
                    />
                </label>
            )}
            <Button onClick={copy} className='pointer-coarse:min-h-11'>
                {copyState === 'copied' ? (
                    <CheckIcon aria-hidden='true' />
                ) : (
                    <CopyIcon aria-hidden='true' />
                )}
                <span aria-live='polite'>
                    {copyState === 'copied' ? 'Plan copied' : 'Copy plan'}
                </span>
            </Button>
        </>
    );
}
