'use client';

import type { ReactNode } from 'react';
import type { Control, FieldValues, FieldPathByValue, UseFormClearErrors } from 'react-hook-form';

import { EyeIcon, MailIcon, EyeOffIcon, LockKeyholeIcon } from '@kivo/ui/icons/symbols';
import { Field, FieldLabel, FieldError, FieldDescription } from '@kivo/ui/primitive/field';
import {
    InputGroup,
    InputGroupInput,
    InputGroupAddon,
    InputGroupButton,
} from '@kivo/ui/primitive/input-group';

import { useAuthField } from '../hooks/use-auth-field';

const fields = {
    email: {
        type: 'email',
        label: 'Email address',
        placeholder: 'you@example.com',
    },
    password: {
        type: 'password',
        label: 'Password',
        placeholder: 'Enter your password',
    },
} as const;

interface Props<T extends FieldValues> {
    name: FieldPathByValue<T, string> & keyof typeof fields;
    control: Control<T>;
    clearErrors?: UseFormClearErrors<T>;
    autoComplete: 'username' | 'email' | 'current-password' | 'new-password';
    hint?: string;
    labelAction?: ReactNode;
}

export function AuthField<T extends FieldValues>({
    name,
    hint,
    control,
    clearErrors,
    labelAction,
    autoComplete,
}: Props<T>) {
    const { field, change, revealed, fieldState, togglePassword } = useAuthField({
        name,
        control,
        clearErrors,
    });
    const { type, label, placeholder } = fields[name];
    const isPassword = type === 'password';
    const id = 'auth-' + name;
    const hintId = id + '-hint';
    const errorId = id + '-error';
    const describedBy = [hint && hintId, fieldState.invalid && errorId].filter(Boolean).join(' ');

    return (
        <Field data-invalid={fieldState.invalid} className='gap-2'>
            <div className='flex min-h-6 flex-wrap items-center justify-between gap-x-3'>
                <FieldLabel htmlFor={id}>{label}</FieldLabel>
                {labelAction}
            </div>
            <InputGroup className='bg-background/50 h-12'>
                <InputGroupAddon>
                    {isPassword ? (
                        <LockKeyholeIcon aria-hidden='true' />
                    ) : (
                        <MailIcon aria-hidden='true' />
                    )}
                </InputGroupAddon>
                {/* Nameless inputs keep sample values out of native submissions before hydration. */}
                <InputGroupInput
                    id={id}
                    type={revealed ? 'text' : type}
                    placeholder={placeholder}
                    className='min-w-0 px-3.5'
                    autoComplete={autoComplete}
                    autoCapitalize='none'
                    spellCheck={false}
                    required
                    aria-invalid={fieldState.invalid}
                    aria-describedby={describedBy || undefined}
                    value={field.value}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    onChange={change}
                />
                {isPassword && (
                    <InputGroupAddon align='inline-end'>
                        <InputGroupButton
                            type='button'
                            size='icon-sm'
                            aria-label={revealed ? 'Hide password' : 'Show password'}
                            onClick={togglePassword}
                        >
                            {revealed ? (
                                <EyeOffIcon aria-hidden='true' />
                            ) : (
                                <EyeIcon aria-hidden='true' />
                            )}
                        </InputGroupButton>
                    </InputGroupAddon>
                )}
            </InputGroup>
            {hint && <FieldDescription id={hintId}>{hint}</FieldDescription>}
            {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
        </Field>
    );
}
