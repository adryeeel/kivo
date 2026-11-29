import { useState } from 'react';

import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';

import type { Debt } from '../helpers/debt';

import { DebtEditor } from './debt-editor';

interface Props {
    disabled: boolean;
    onSave: (debt: Debt) => void;
}

export function AddDebt({ onSave, disabled }: Props) {
    const [open, setOpen] = useState(false);
    const openEditor = () => setOpen(true);

    return (
        <>
            <Button size='sm' disabled={disabled} aria-haspopup='dialog' onClick={openEditor}>
                <PlusIcon data-icon='inline-start' aria-hidden='true' />
                Add debt
            </Button>
            <DebtEditor open={open} onOpenChange={setOpen} onSave={onSave} />
        </>
    );
}
