import type { CSSProperties } from 'react';

import { Badge } from '@kivo/ui/primitive/badge';

import type { Category } from '@/parts/dashboard/helpers/finance';
import { categoryIcons } from '@/parts/dashboard/const/navigation';

const categoryColors = {
    Home: 'var(--category-home)',
    Other: 'var(--category-other)',
    Dining: 'var(--category-dining)',
    Groceries: 'var(--category-groceries)',
    Utilities: 'var(--category-utilities)',
    Transport: 'var(--category-transport)',
} satisfies Record<Category, string>;

interface Props {
    category: Category;
}

function categoryStyle(category: Category) {
    return { '--expense-category': categoryColors[category] } as CSSProperties;
}

export function ExpenseCategoryBadge({ category }: Props) {
    return (
        <Badge
            variant='secondary'
            style={categoryStyle(category)}
            className='h-auto max-w-full rounded-md border-0 bg-current/10 whitespace-normal text-(color:--expense-category)'
        >
            {category}
        </Badge>
    );
}

export function ExpenseCategoryIcon({ category }: Props) {
    const Icon = categoryIcons[category];

    return (
        <span
            style={categoryStyle(category)}
            className='hidden size-8 shrink-0 items-center justify-center rounded-lg bg-current/10 text-(color:--expense-category) @min-[32rem]:flex'
        >
            <Icon className='size-4' aria-hidden='true' />
        </span>
    );
}
