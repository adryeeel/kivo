import type { ReactNode, ComponentProps } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { Field, FieldLabel } from '@kivo/ui/primitive/field';

interface Props extends Omit<ComponentProps<typeof Input>, 'children' | 'inputMode'> {
    id: string;
    label: string;
    currency: string;
    children?: ReactNode;
}

export function AmountField({ id, label, currency, children, ...input }: Props) {
    return (
        <Field data-invalid={input['aria-invalid'] || undefined}>
            <FieldLabel htmlFor={id}>
                {label} ({currency})
            </FieldLabel>
            <Input id={id} inputMode='decimal' {...input} />
            {children}
        </Field>
    );
}
