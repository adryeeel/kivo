import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { signupSchema } from '../helpers/signup-schema';

export function useSignupForm(onConfirmed: () => void) {
    const form = useForm({
        resolver: zodResolver(signupSchema),
        defaultValues: { email: '', password: '' },
    });

    const submit = form.handleSubmit(() => {
        form.reset();
        onConfirmed();
    });

    return { submit, control: form.control, isSubmitting: form.formState.isSubmitting };
}
