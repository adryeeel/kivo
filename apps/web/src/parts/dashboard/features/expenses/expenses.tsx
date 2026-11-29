import { Button } from '@kivo/ui/primitive/button';
import { SearchIcon } from '@kivo/ui/icons/symbols';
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
            <Card size='sm' variant='outline'>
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
                <CardContent className='@container flex min-w-0 flex-col gap-3'>
                    {expanded && (
                        <ExpenseFilters
                            query={query}
                            category={category}
                            onQueryChange={setQuery}
                            onCategoryChange={onCategoryChange}
                        />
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
                                {visible.map((expense) => (
                                    <ExpenseRow
                                        key={expense.id}
                                        data={data}
                                        expense={expense}
                                        onSelect={setSelected}
                                    />
                                ))}
                            </ul>
                        </>
                    )}
                </CardContent>
            </Card>
            <ExpenseDetails data={data} expense={selected} onClose={closeDetails} />
        </>
    );
}
