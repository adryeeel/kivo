import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';

import { signupSchema } from '../helpers/signup-schema';

export function useSignupForm() {
    const router = useRouter();
    const form = useForm({
        resolver: zodResolver(signupSchema),
        defaultValues: { email: '', password: '' },
    });

    const submit = form.handleSubmit(() => {
        form.reset();
        router.push('/dashboard');
    });

    return { submit, control: form.control, isSubmitting: form.formState.isSubmitting };
}
