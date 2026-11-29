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

import type { Category, DashboardData } from '../../helpers/finance';

import { useExpenses } from './hooks/use-expenses';
import { ExpenseRow } from './components/expense-row';
import { ExpenseFilters } from './components/expense-filters';
import { ExpenseDetails } from './components/expense-details';

interface Props {
    data: DashboardData;
    month: string;
    expanded: boolean;
    category: Category | 'all';
    onCategoryChange: (category: Category | 'all') => void;
    onViewAll: () => void;
}

export function Expenses({ data, month, expanded, category, onViewAll, onCategoryChange }: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const { query, visible, setQuery, selected, filtered, setSelected } = useExpenses(
        data,
        month,
        expanded,
        category,
    );
    const clearFilters = () => {
        setQuery('');
        onCategoryChange('all');
    };
    const closeDetails = () => setSelected(null);

    return (
        <>
            <Card size='sm' variant='outline' className={visible.length > 0 ? 'pb-0' : undefined}>
                <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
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
                        <CardAction className='-mt-1.5 -mr-3 max-w-full'>
                            <Button
                                size='sm'
                                variant='ghost'
                                className='max-w-full whitespace-normal'
                                onClick={onViewAll}
                            >
                                View all expenses
                            </Button>
                        </CardAction>
                    )}
                </CardHeader>
                <CardContent className='@container flex min-w-0 flex-col gap-4 px-0'>
                    {expanded && (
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
                            <Button size='sm' variant='outline' onClick={clearFilters}>
                                Clear filters
                            </Button>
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
                                        className='w-13 px-1 text-center @min-[36rem]:w-14 @min-[56rem]:w-16'
                                    >
                                        More
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {visible.map((expense) => (
                                    <ExpenseRow
                                        key={expense.id}
                                        data={data}
                                        expense={expense}
                                        onSelect={setSelected}
                                    />
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
            <ExpenseDetails data={data} expense={selected} onClose={closeDetails} />
        </>
    );
}
