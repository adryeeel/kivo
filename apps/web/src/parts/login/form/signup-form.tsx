'use client';

import { Button } from '@kivo/ui/primitive/button';
import { FieldGroup } from '@kivo/ui/primitive/field';
import { ArrowRightIcon } from '@kivo/ui/icons/symbols';

import { AuthField } from './components/auth-field';
import { useSignupForm } from './hooks/use-signup-form';
import { minimumPasswordLength, maximumPasswordLength } from './helpers/signup-schema';

interface Props {
    onConfirmed: () => void;
}

export function SignupForm({ onConfirmed }: Props) {
    const { submit, control, isSubmitting } = useSignupForm(onConfirmed);

    return (
        <form noValidate aria-label='Create an account' onSubmit={submit}>
            <FieldGroup className='gap-5'>
                <AuthField name='email' autoComplete='email' control={control} />
                <AuthField
                    name='password'
                    autoComplete='new-password'
                    control={control}
                    hint={`Use ${minimumPasswordLength} to ${maximumPasswordLength} characters. A few words work well.`}
                />
                <Button type='submit' className='mt-1 min-h-12 w-full' disabled={isSubmitting}>
                    Sign up
                    <ArrowRightIcon aria-hidden='true' data-icon='inline-end' />
                </Button>
            </FieldGroup>
        </form>
    );
}
