'use client';

import { Button } from '@kivo/ui/primitive/button';
import { FieldGroup } from '@kivo/ui/primitive/field';
import { ArrowRightIcon } from '@kivo/ui/icons/symbols';

import { AuthField } from '../components/auth-field';

import { SigninHelp } from './components/help-dialog';
import { useSigninForm } from './hooks/use-signin-form';

export function SigninForm() {
    const { notice, submit, control, clearErrors, clearNotice, isSubmitting } = useSigninForm();

    return (
        <form noValidate aria-label='Sign in' onChange={clearNotice} onSubmit={submit}>
            <FieldGroup className='gap-5'>
                <AuthField
                    name='email'
                    autoComplete='username'
                    control={control}
                    clearErrors={clearErrors}
                />
                <AuthField
                    name='password'
                    autoComplete='current-password'
                    labelAction={<SigninHelp />}
                    control={control}
                    clearErrors={clearErrors}
                />
                <Button type='submit' className='mt-1 min-h-12 w-full' disabled={isSubmitting}>
                    Sign in
                    <ArrowRightIcon aria-hidden='true' data-icon='inline-end' />
                </Button>
                {notice && (
                    <output className='bg-muted text-muted-foreground rounded-lg px-4 py-3 text-sm leading-6'>
                        Sign-in is unavailable right now. You can explore Kivo using the demo below.
                    </output>
                )}
            </FieldGroup>
        </form>
    );
}
