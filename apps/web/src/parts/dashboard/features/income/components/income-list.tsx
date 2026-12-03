import { useState } from 'react';

import { Card, CardTitle, CardHeader, CardContent } from '@kivo/ui/primitive/card';
import { Empty, EmptyTitle, EmptyHeader, EmptyDescription } from '@kivo/ui/primitive/empty';

import type { DashboardData } from '@/parts/dashboard/helpers/finance';

import type { Income } from '../helpers/income';

import { IncomeEntry } from './income-entry';
import { IncomeEditor } from './income-editor';

interface Props {
    data: DashboardData;
    month: string;
    onSave: (income: Income) => void;
}

export function IncomeList({ data, month, onSave }: Props) {
    const [editing, setEditing] = useState<Income>();
    const [editorOpen, setEditorOpen] = useState(false);
    const income = data.income
        .filter((item) => item.date.startsWith(`${month}-`))
        .toSorted((a, b) => b.date.localeCompare(a.date));
    const editIncome = (income: Income) => {
        setEditing(income);
        setEditorOpen(true);
    };

    return (
        <>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2'>Your income</CardTitle>
                </CardHeader>
                <CardContent>
                    {income.length === 0 ? (
                        <Empty>
                            <EmptyHeader>
                                <EmptyTitle>No income recorded this month</EmptyTitle>
                                <EmptyDescription>
                                    Add a salary payment or self-employed receipt with its actual
                                    deductions.
                                </EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                    ) : (
                        <ul className='divide-y'>
                            {income.map((item) => (
                                <IncomeEntry
                                    key={item.id}
                                    data={data}
                                    item={item}
                                    onEdit={editIncome}
                                />
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
            {editing && (
                <IncomeEditor
                    key={editing.id}
                    income={editing}
                    open={editorOpen}
                    month={month}
                    months={data.months.map((item) => item.value)}
                    asOf={data.asOf}
                    currency={data.workspace.currency}
                    onOpenChange={setEditorOpen}
                    onSave={onSave}
                />
            )}
        </>
    );
}
