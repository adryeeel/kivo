import { categories, type Category } from '@dashboard/model';

import { SearchIcon } from '@kivo/ui/icons/symbols';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { InputGroup, InputGroupInput, InputGroupAddon } from '@kivo/ui/primitive/input-group';

interface Props {
    query: string;
    order: string;
    onOrderChange: (order: string) => void;
    category: Category | 'all';
    onQueryChange: (query: string) => void;
    onCategoryChange: (category: Category | 'all') => void;
}

export function ExpenseFilters({
    order,
    query,
    category,
    onOrderChange,
    onQueryChange,
    onCategoryChange,
}: Props) {
    const handleQueryChange = (event: React.ChangeEvent<HTMLInputElement>) =>
        onQueryChange(event.target.value);
    const handleCategoryChange = (value: string | null) =>
        onCategoryChange(value as Category | 'all');

    return (
        <div className='grid grid-cols-2 items-center gap-2 @min-[34rem]:grid-cols-[1fr_auto_auto]'>
            <InputGroup className='border-border col-span-2 min-w-0 @min-[34rem]:col-span-1'>
                <InputGroupAddon>
                    <SearchIcon aria-hidden='true' />
                </InputGroupAddon>
                <InputGroupInput
                    aria-label='Search expenses'
                    className='placeholder:text-sm'
                    placeholder='Search expenses…'
                    value={query}
                    onChange={handleQueryChange}
                />
            </InputGroup>
            <SelectMenu
                value={category}
                onValueChange={handleCategoryChange}
                items={[
                    { value: 'all', label: 'All categories' },
                    ...categories.map((value) => ({ value, label: value })),
                ]}
                trigger={{
                    'aria-label': 'Filter by category',
                    className: 'w-full @min-[34rem]:w-40',
                }}
            />
            <SelectMenu
                value={order}
                onValueChange={(value) => {
                    if (value) onOrderChange(value);
                }}
                items={[
                    { value: 'recent', label: 'Newest first' },
                    { value: 'oldest', label: 'Oldest first' },
                    { value: 'largest', label: 'Highest amount' },
                    { value: 'smallest', label: 'Lowest amount' },
                ]}
                trigger={{ 'aria-label': 'Sort expenses', className: 'w-full @min-[34rem]:w-40' }}
            />
        </div>
    );
}
