'use client';

import { useState } from 'react';
import { Controller } from 'react-hook-form';
import type { Control, FieldValues, FieldPathByValue, UseFormClearErrors } from 'react-hook-form';

import { EyeIcon, EyeOffIcon } from '@kivo/ui/icons/symbols';
import { Field, FieldLabel, FieldError, FieldDescription } from '@kivo/ui/primitive/field';
import {
    InputGroup,
    InputGroupInput,
    InputGroupAddon,
    InputGroupButton,
} from '@kivo/ui/primitive/input-group';

import { LoginHelp } from './help-dialog';

const fields = {
    name: { type: 'text', label: 'Name', placeholder: 'e.g. Ana Silva' },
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
    autoComplete: 'name' | 'username' | 'email' | 'current-password' | 'new-password';
    hint?: string;
}

export function AuthField<T extends FieldValues>({
    name,
    hint,
    control,
    clearErrors,
    autoComplete,
}: Props<T>) {
    const [revealed, setRevealed] = useState(false);
    const { type, label, placeholder } = fields[name];
    const isPassword = type === 'password';
    const id = 'auth-' + name;
    const hintId = id + '-hint';
    const errorId = id + '-error';
    const togglePassword = () => setRevealed((previous) => !previous);

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => {
                const describedBy = [hint && hintId, fieldState.invalid && errorId]
                    .filter(Boolean)
                    .join(' ');

                const change = (event: React.ChangeEvent<HTMLInputElement>) => {
                    clearErrors?.(name);
                    field.onChange(event);
                };

                return (
                    <Field data-invalid={fieldState.invalid} className="gap-2">
                        <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-3">
                            <FieldLabel htmlFor={id}>{label}</FieldLabel>
                            {autoComplete === 'current-password' && <LoginHelp />}
                        </div>
                        <InputGroup className="h-12">
                            {/* Nameless inputs keep sample values out of native submissions before hydration. */}
                            <InputGroupInput
                                id={id}
                                type={revealed ? 'text' : type}
                                placeholder={placeholder}
                                className="min-w-0 px-3.5"
                                autoComplete={autoComplete}
                                autoCapitalize={name === 'name' ? 'words' : 'none'}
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
                                <InputGroupAddon align="inline-end">
                                    <InputGroupButton
                                        type="button"
                                        size="icon-sm"
                                        aria-label={revealed ? 'Hide password' : 'Show password'}
                                        onClick={togglePassword}
                                    >
                                        {revealed ? (
                                            <EyeOffIcon aria-hidden="true" />
                                        ) : (
                                            <EyeIcon aria-hidden="true" />
                                        )}
                                    </InputGroupButton>
                                </InputGroupAddon>
                            )}
                        </InputGroup>
                        {hint && <FieldDescription id={hintId}>{hint}</FieldDescription>}
                        {fieldState.invalid && (
                            <FieldError id={errorId} errors={[fieldState.error]} />
                        )}
                    </Field>
                );
            }}
        />
    );
}
