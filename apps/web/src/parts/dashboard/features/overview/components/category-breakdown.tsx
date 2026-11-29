import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import { formatMoney } from '../../../helpers/finance';
import { categoryIcons } from '../../../const/navigation';
import type { Category, DashboardData } from '../../../helpers/finance';

interface Props {
    data: DashboardData;
    breakdown: { name: Category; amount: number }[];
    total: number;
    onSelect: (category: Category) => void;
}

export function CategoryBreakdown({ data, total, onSelect, breakdown }: Props) {
    const money = (amount: number) => formatMoney(amount, data.workspace);

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle>
                    <h2>By category</h2>
                </CardTitle>
                <CardDescription>Share of recorded spending. Choose to explore.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className='flex flex-col gap-1'>
                    {breakdown.map(({ name, amount }) => {
                        const Icon = categoryIcons[name];
                        const selectCategory = () => onSelect(name);

                        return (
                            <button
                                type='button'
                                key={name}
                                onClick={selectCategory}
                                className='hover:bg-muted focus-visible:outline-ring flex min-w-0 items-center gap-3 rounded-lg px-2 py-1.5 text-left outline-offset-2 [@media(pointer:coarse)]:min-h-11'
                            >
                                <Icon
                                    className='text-muted-foreground size-5 shrink-0'
                                    aria-hidden='true'
                                />
                                <span className='flex min-w-0 flex-1 flex-col gap-1'>
                                    <span className='flex flex-wrap justify-between gap-3 text-sm'>
                                        <span>{name}</span>
                                        <span className='flex gap-3 font-medium tabular-nums'>
                                            <span>{money(amount)}</span>
                                            <span className='text-muted-foreground w-9 text-right font-normal'>
                                                {total > 0 ? Math.round((amount / total) * 100) : 0}
                                                %
                                            </span>
                                        </span>
                                    </span>
                                    <span className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                                        <span
                                            className='bg-muted-foreground block h-full rounded-full'
                                            style={{
                                                width: `${total > 0 ? (amount / total) * 100 : 0}%`,
                                            }}
                                        />
                                    </span>
                                </span>
                            </button>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
