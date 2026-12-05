'use client';

import { Button } from '@kivo/ui/primitive/button';
import { FieldGroup } from '@kivo/ui/primitive/field';
import { ArrowRightIcon } from '@kivo/ui/icons/symbols';

import { AuthField } from './components/auth-field';
import { useOnboardingForm } from './hooks/use-onboarding-form';

export function OnboardingForm() {
    const { submit, control, isSubmitting } = useOnboardingForm();

    return (
        <form noValidate aria-label='Set up your profile' onSubmit={submit}>
            <FieldGroup className='gap-5'>
                <AuthField name='name' autoComplete='name' control={control} />
                <Button type='submit' className='mt-1 min-h-12 w-full' disabled={isSubmitting}>
                    Finish setup
                    <ArrowRightIcon aria-hidden='true' data-icon='inline-end' />
                </Button>
            </FieldGroup>
        </form>
    );
}
