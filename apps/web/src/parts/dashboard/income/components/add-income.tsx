import { useState } from 'react';
import type { Income } from '@dashboard/income/helpers/income';

import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';

import { IncomeEditor } from './income-editor';

interface Props {
    month: string;
    asOf: string;
    currency: string;
    months: string[];
    onSave: (income: Income) => void;
}

export function AddIncome(props: Props) {
    const [open, setOpen] = useState(false);
    const openEditor = () => setOpen(true);

    return (
        <>
            <Button size='sm' aria-haspopup='dialog' onClick={openEditor}>
                <PlusIcon data-icon='inline-start' aria-hidden='true' />
                Add income
            </Button>
            <IncomeEditor {...props} open={open} onOpenChange={setOpen} />
        </>
    );
}
