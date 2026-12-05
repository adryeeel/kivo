import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useController } from 'react-hook-form';
import type { Control, FieldValues, FieldPathByValue, UseFormClearErrors } from 'react-hook-form';

interface Options<T extends FieldValues> {
    name: FieldPathByValue<T, string>;
    control: Control<T>;
    clearErrors?: UseFormClearErrors<T>;
}

export function useAuthField<T extends FieldValues>({ name, control, clearErrors }: Options<T>) {
    const { field, fieldState } = useController({ name, control });
    const [revealed, setRevealed] = useState(false);

    const togglePassword = () => setRevealed((previous) => !previous);
    const change = (event: ChangeEvent<HTMLInputElement>) => {
        clearErrors?.(name);
        field.onChange(event);
    };

    return { field, change, revealed, fieldState, togglePassword };
}
