import { useState } from 'react';

import { Badge } from '@kivo/ui/primitive/badge';
import { Button } from '@kivo/ui/primitive/button';
import { SearchIcon, ReceiptTextIcon } from '@kivo/ui/icons/symbols';
import { InputGroup, InputGroupInput, InputGroupAddon } from '@kivo/ui/primitive/input-group';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Empty,
    EmptyMedia,
    EmptyTitle,
    EmptyHeader,
    EmptyDescription,
} from '@kivo/ui/primitive/empty';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';
import {
    Select,
    SelectItem,
    SelectValue,
    SelectGroup,
    SelectTrigger,
    SelectContent,
} from '@kivo/ui/primitive/select';

import { categoryIcons } from '../const/navigation';
import { categories, formatMoney } from '../helpers/finance';
import type { Expense, Category, DashboardData } from '../helpers/finance';

interface Props {
    data: DashboardData;
    expenses: Expense[];
    expanded: boolean;
    category: Category | 'all';
    onCategoryChange: (category: Category | 'all') => void;
    onViewAll: () => void;
}

export function Expenses({
    data,
    expenses,
    expanded,
    category,
    onViewAll,
    onCategoryChange,
}: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState<Expense | null>(null);
    const filtered = expenses.filter(
        (expense) =>
            (category === 'all' || expense.category === category) &&
            expense.description.toLowerCase().includes(query.trim().toLowerCase()),
    );
    const visible = expanded ? filtered : filtered.slice(0, 4);
    const dateFormat = new Intl.DateTimeFormat(data.workspace.locale, {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    });

    return (
        <>
            <Card size='sm' variant='outline'>
                <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-3'>
                    <div className='flex min-w-0 flex-col gap-1'>
                        <CardTitle>
                            <h2>
                                {expanded
                                    ? isPersonal
                                        ? 'Personal expenses'
                                        : 'Family expenses'
                                    : 'Recent expenses'}
                            </h2>
                        </CardTitle>
                        <CardDescription>
                            {expanded
                                ? `${filtered.length} ${isPersonal ? 'personal ' : ''}expenses in this month`
                                : isPersonal
                                  ? 'Only in your personal workspace.'
                                  : 'Your latest shared activity.'}
                        </CardDescription>
                    </div>
                    {!expanded && (
                        <Button size='sm' variant='ghost' onClick={onViewAll}>
                            View all expenses
                        </Button>
                    )}
                </CardHeader>
                <CardContent className='@container flex min-w-0 flex-col gap-3'>
                    {expanded && (
                        <div className='flex flex-wrap gap-3'>
                            <InputGroup className='min-w-0 flex-1 basis-40'>
                                <InputGroupAddon>
                                    <SearchIcon aria-hidden='true' />
                                </InputGroupAddon>
                                <InputGroupInput
                                    aria-label='Search expenses'
                                    placeholder='Search expenses…'
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                />
                            </InputGroup>
                            <Select
                                value={category}
                                onValueChange={(value) =>
                                    onCategoryChange(value as Category | 'all')
                                }
                                items={[
                                    { value: 'all', label: 'All categories' },
                                    ...categories.map((value) => ({ value, label: value })),
                                ]}
                            >
                                <SelectTrigger size='sm' aria-label='Filter by category'>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value='all'>All categories</SelectItem>
                                        {categories.map((item) => (
                                            <SelectItem key={item} value={item}>
                                                {item}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                    {visible.length === 0 ? (
                        <Empty>
                            <EmptyHeader>
                                <EmptyMedia variant='icon'>
                                    <SearchIcon />
                                </EmptyMedia>
                                <EmptyTitle>No expenses found</EmptyTitle>
                                <EmptyDescription>
                                    Try another search or category, or add your first expense.
                                </EmptyDescription>
                            </EmptyHeader>
                            <Button
                                size='sm'
                                variant='outline'
                                onClick={() => {
                                    setQuery('');
                                    onCategoryChange('all');
                                }}
                            >
                                Clear filters
                            </Button>
                        </Empty>
                    ) : (
                        <>
                            <div
                                aria-hidden='true'
                                className='text-muted-foreground hidden grid-cols-[2rem_minmax(0,1fr)_6rem_5rem] gap-3 border-b pb-2 text-xs @min-[28rem]:grid'
                            >
                                <span />
                                <span>Expense</span>
                                <span>Category</span>
                                <span className='text-right'>Amount</span>
                            </div>
                            <ul className='divide-y'>
                                {visible.map((expense) => {
                                    const Icon = categoryIcons[expense.category];
                                    const payer = data.members.find(
                                        (member) => member.id === expense.payerId,
                                    );

                                    return (
                                        <li key={expense.id}>
                                            <button
                                                type='button'
                                                onClick={() => setSelected(expense)}
                                                className='hover:bg-muted/60 focus-visible:outline-ring -mx-2 grid w-[calc(100%+1rem)] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md px-2 py-3 text-left outline-offset-2 @min-[28rem]:grid-cols-[auto_minmax(0,1fr)_6rem_5rem]'
                                            >
                                                <span className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg'>
                                                    <Icon className='size-4' aria-hidden='true' />
                                                </span>
                                                <span className='flex min-w-0 flex-col gap-1'>
                                                    <span className='truncate font-medium'>
                                                        {expense.description}
                                                    </span>
                                                    <span className='text-muted-foreground text-sm'>
                                                        {payer?.id === data.currentMemberId
                                                            ? 'You'
                                                            : payer?.name}{' '}
                                                        paid <span aria-hidden='true'>·</span>{' '}
                                                        {dateFormat.format(
                                                            new Date(`${expense.date}T12:00:00Z`),
                                                        )}
                                                    </span>
                                                </span>
                                                <span className='text-muted-foreground hidden text-sm @min-[28rem]:block'>
                                                    {expense.category}
                                                </span>
                                                <span className='flex items-center justify-end gap-2'>
                                                    <span className='font-medium tabular-nums'>
                                                        {formatMoney(
                                                            expense.amountMinor,
                                                            data.workspace,
                                                        )}
                                                    </span>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </>
                    )}
                </CardContent>
            </Card>
            <Dialog
                open={selected !== null}
                onOpenChange={(open) => {
                    if (!open) setSelected(null);
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{selected?.description}</DialogTitle>
                        <DialogDescription>
                            {isPersonal
                                ? 'Personal expense details · Only you'
                                : 'Shared expense details'}
                        </DialogDescription>
                    </DialogHeader>
                    {selected && (
                        <div className='flex flex-col gap-5'>
                            <div className='flex flex-wrap items-center justify-between gap-3'>
                                <p className='font-heading text-3xl font-semibold tabular-nums'>
                                    {formatMoney(selected.amountMinor, data.workspace)}
                                </p>
                                <Badge variant='secondary'>{selected.category}</Badge>
                            </div>
                            <p className='text-muted-foreground text-sm'>
                                Paid by{' '}
                                {
                                    data.members.find((member) => member.id === selected.payerId)
                                        ?.name
                                }{' '}
                                on {dateFormat.format(new Date(`${selected.date}T12:00:00Z`))}.
                            </p>
                            {isPersonal ? (
                                <p className='text-muted-foreground text-sm'>
                                    This expense belongs to your personal workspace.
                                </p>
                            ) : (
                                <>
                                    <h3 className='flex items-center gap-2 font-medium'>
                                        <ReceiptTextIcon className='size-4' aria-hidden='true' />{' '}
                                        Split equally
                                    </h3>
                                    <dl className='flex flex-col gap-4'>
                                        {selected.shares.map((share) => (
                                            <div
                                                key={share.memberId}
                                                className='flex items-center justify-between gap-3'
                                            >
                                                <dt>
                                                    {
                                                        data.members.find(
                                                            (member) =>
                                                                member.id === share.memberId,
                                                        )?.name
                                                    }
                                                    {share.memberId === data.currentMemberId
                                                        ? ' (you)'
                                                        : ''}
                                                </dt>
                                                <dd className='tabular-nums'>
                                                    {formatMoney(share.amountMinor, data.workspace)}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
