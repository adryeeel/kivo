'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@kivo/ui/primitive/button';
import { FieldGroup } from '@kivo/ui/primitive/field';
import { ArrowRightIcon } from '@kivo/ui/icons/symbols';

import { AuthField } from './components/auth-field';
import { loginSchema } from './helpers/login-schema';

export function LoginForm() {
    const [notice, setNotice] = useState(false);
    const form = useForm({
        mode: 'onSubmit',
        reValidateMode: 'onSubmit',
        resolver: zodResolver(loginSchema),
        defaultValues: { email: '', password: '' },
    });

    const clearNotice = () => setNotice(false);
    const showNotice = () => setNotice(true);
    const submit = form.handleSubmit(showNotice, clearNotice);

    return (
        <form noValidate aria-label="Sign in" onChange={clearNotice} onSubmit={submit}>
            <FieldGroup className="gap-5">
                <AuthField
                    name="email"
                    autoComplete="username"
                    control={form.control}
                    clearErrors={form.clearErrors}
                />
                <AuthField
                    name="password"
                    autoComplete="current-password"
                    control={form.control}
                    clearErrors={form.clearErrors}
                />
                <Button
                    type="submit"
                    className="mt-1 min-h-12 w-full"
                    disabled={form.formState.isSubmitting}
                >
                    Sign in
                    <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
                </Button>
                {notice && (
                    <output className="bg-muted text-muted-foreground rounded-lg px-4 py-3 text-sm leading-6">
                        Sign-in is unavailable right now. You can explore Kivo using the demo below.
                    </output>
                )}
            </FieldGroup>
        </form>
    );
}
