import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';

import { onboardingSchema } from '../helpers/onboarding-schema';

export function useOnboardingForm() {
    const router = useRouter();
    const form = useForm({
        defaultValues: { name: '' },
        resolver: zodResolver(onboardingSchema),
    });

    const submit = form.handleSubmit(() => {
        form.reset();
        router.push('/dashboard');
    });

    return { submit, control: form.control, isSubmitting: form.formState.isSubmitting };
}
