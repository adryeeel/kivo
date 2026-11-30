import { SearchIcon } from '@kivo/ui/icons/symbols';
import { InputGroup, InputGroupInput, InputGroupAddon } from '@kivo/ui/primitive/input-group';
import {
    Select,
    SelectItem,
    SelectValue,
    SelectGroup,
    SelectTrigger,
    SelectContent,
} from '@kivo/ui/primitive/select';

import { categories } from '../../../helpers/finance';
import type { Category } from '../../../helpers/finance';

interface Props {
    query: string;
    category: Category | 'all';
    onQueryChange: (query: string) => void;
    onCategoryChange: (category: Category | 'all') => void;
}

export function ExpenseFilters({ query, category, onQueryChange, onCategoryChange }: Props) {
    const handleQueryChange = (event: React.ChangeEvent<HTMLInputElement>) =>
        onQueryChange(event.target.value);
    const handleCategoryChange = (value: string | null) =>
        onCategoryChange(value as Category | 'all');

    return (
        <div className='flex flex-wrap items-center gap-3'>
            <InputGroup className='border-border min-w-0 flex-1 basis-56'>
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
            <Select
                value={category}
                onValueChange={handleCategoryChange}
                items={[
                    { value: 'all', label: 'All categories' },
                    ...categories.map((value) => ({ value, label: value })),
                ]}
            >
                <SelectTrigger aria-label='Filter by category' className='w-full sm:w-48'>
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
    );
}
