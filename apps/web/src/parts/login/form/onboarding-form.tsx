'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@kivo/ui/primitive/button';
import { FieldGroup } from '@kivo/ui/primitive/field';
import { ArrowRightIcon } from '@kivo/ui/icons/symbols';

import { AuthField } from './components/auth-field';

const onboardingSchema = z.object({
    name: z.string().trim().min(1, 'Enter your name.').max(100, 'Use 100 characters or fewer.'),
});

export function OnboardingForm() {
    const router = useRouter();
    const form = useForm({
        defaultValues: { name: '' },
        resolver: zodResolver(onboardingSchema),
    });

    const submit = form.handleSubmit(() => {
        form.reset();
        router.push('/dashboard');
    });

    return (
        <form noValidate aria-label="Set up your profile" onSubmit={submit}>
            <FieldGroup className="gap-5">
                <AuthField name="name" autoComplete="name" control={form.control} />
                <Button
                    type="submit"
                    className="mt-1 min-h-12 w-full"
                    disabled={form.formState.isSubmitting}
                >
                    Finish setup
                    <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
                </Button>
            </FieldGroup>
        </form>
    );
}
