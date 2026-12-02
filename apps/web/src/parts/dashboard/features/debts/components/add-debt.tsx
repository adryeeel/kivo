import { useState } from 'react';

import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';

import type { Debt } from '../helpers/debt';

import { DebtEditor } from './debt-editor';

interface Props {
    disabled: boolean;
    currency: string;
    onSave: (debt: Debt) => void;
}

export function AddDebt({ onSave, disabled, currency }: Props) {
    const [open, setOpen] = useState(false);
    const openEditor = () => setOpen(true);

    return (
        <>
            <Button
                size='sm'
                className='pointer-coarse:min-h-11'
                disabled={disabled}
                aria-haspopup='dialog'
                onClick={openEditor}
            >
                <PlusIcon data-icon='inline-start' aria-hidden='true' />
                Add debt
            </Button>
            <DebtEditor currency={currency} open={open} onOpenChange={setOpen} onSave={onSave} />
        </>
    );
}
