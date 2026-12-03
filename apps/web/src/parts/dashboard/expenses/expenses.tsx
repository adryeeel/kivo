import type { Route } from 'next';
import { DashboardButtonLink } from '@dashboard/navigation';
import type { Expense, Category, DashboardData } from '@dashboard/finance';

import { Button } from '@kivo/ui/primitive/button';
import { SearchIcon } from '@kivo/ui/icons/symbols';
import { Table, TableRow, TableBody, TableHead, TableHeader } from '@kivo/ui/primitive/table';
import {
    Empty,
    EmptyMedia,
    EmptyTitle,
    EmptyHeader,
    EmptyDescription,
} from '@kivo/ui/primitive/empty';
import {
    Card,
    CardTitle,
    CardHeader,
    CardAction,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import { useExpenses } from './hooks/use-expenses';
import { ExpenseRow } from './components/expense-row';
import { ExpenseFilters } from './components/expense-filters';
import { ExpenseDetails } from './components/expense-details';

interface Props {
    data: DashboardData;
    month: string;
    expanded: boolean;
    oneOffOnly?: boolean;
    category?: Category | 'all';
    onCategoryChange?: (category: Category | 'all') => void;
    viewAllHref?: Route;
    onSplitExpense?: (id: string, members: string[]) => void;
}

export function Expenses({
    data,
    month,
    expanded,
    viewAllHref,
    onSplitExpense,
    category = 'all',
    onCategoryChange,
    oneOffOnly = false,
}: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const receiptTrigger = useRef<HTMLButtonElement>(null);
    const { query, visible, setQuery, selected, filtered, setSelected } = useExpenses(
        data,
        month,
        expanded,
        category,
        oneOffOnly,
    );
    const clearFilters = () => {
        setQuery('');
        onCategoryChange?.('all');
    };
    const closeDetails = () => setSelected(null);
    const openDetails = (expense: Expense, trigger: HTMLButtonElement) => {
        receiptTrigger.current = trigger;
        setSelected(expense);
    };

    return (
        <>
            <Card size='sm' variant='outline' className={visible.length > 0 ? 'pb-0' : undefined}>
                <CardHeader className='gap-x-2 gap-y-1'>
                    <CardTitle className='min-w-0'>
                        <h2>
                            {expanded
                                ? isPersonal
                                    ? 'Personal expenses'
                                    : category === 'all'
                                      ? 'One-off expenses'
                                      : 'Matching expenses'
                                : 'Recent expenses'}
                        </h2>
                    </CardTitle>
                    {!expanded && viewAllHref && (
                        <CardAction className='row-span-1 -mt-1.5 -mr-3 max-w-[45cqw]'>
                            <DashboardButtonLink
                                size='sm'
                                variant='ghost'
                                className='h-auto min-h-8 max-w-full py-1 text-right whitespace-normal'
                                href={viewAllHref}
                            >
                                View all expenses
                            </DashboardButtonLink>
                        </CardAction>
                    )}
                    <CardDescription className='col-span-full'>
                        {expanded
                            ? `${filtered.length} ${isPersonal ? 'personal ' : ''}expenses in this month`
                            : isPersonal
                              ? 'Only in your personal workspace.'
                              : 'Your latest shared activity.'}
                    </CardDescription>
                </CardHeader>
                <CardContent className='@container flex min-w-0 flex-col gap-4 px-0'>
                    {expanded && onCategoryChange && (
                        <div className='px-4'>
                            <ExpenseFilters
                                query={query}
                                category={category}
                                onQueryChange={setQuery}
                                onCategoryChange={onCategoryChange}
                            />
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
                            {expanded && (
                                <Button size='sm' variant='outline' onClick={clearFilters}>
                                    Clear filters
                                </Button>
                            )}
                        </Empty>
                    ) : (
                        <Table
                            aria-label={expanded ? 'Expenses' : 'Recent expenses'}
                            className='min-w-72 table-fixed'
                        >
                            <TableHeader className='[&_th]:h-auto [&_th]:py-3.5'>
                                <TableRow>
                                    <TableHead scope='col' className='px-2.5 @min-[32rem]:pl-15'>
                                        Expense
                                    </TableHead>
                                    <TableHead
                                        scope='col'
                                        className='w-21 px-1 @min-[36rem]:w-1/5 @min-[36rem]:px-4'
                                    >
                                        Category
                                    </TableHead>
                                    <TableHead
                                        scope='col'
                                        className='hidden px-4 @min-[36rem]:table-cell @min-[36rem]:w-[16%]'
                                    >
                                        Paid by
                                    </TableHead>
                                    <TableHead
                                        scope='col'
                                        className='w-17 px-1 text-center @min-[36rem]:w-[17%] @min-[36rem]:px-4'
                                    >
                                        Amount
                                    </TableHead>
                                    <TableHead
                                        scope='col'
                                        aria-label='Receipt'
                                        className='w-13 px-1 text-center @min-[36rem]:w-14 @min-[56rem]:w-16'
                                    />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {visible.map((expense) => (
                                    <ExpenseRow
                                        key={expense.id}
                                        data={data}
                                        expense={expense}
                                        onSelect={openDetails}
                                    />
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
            <ExpenseDetails
                data={data}
                expense={selected}
                returnFocus={receiptTrigger}
                onClose={closeDetails}
                onSplitExpense={onSplitExpense}
            />
        </>
    );
}
import { useRef } from 'react';
