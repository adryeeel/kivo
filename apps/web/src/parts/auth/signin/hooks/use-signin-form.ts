import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { signinSchema } from '../helpers/signin-schema';

export function useSigninForm() {
    const [notice, setNotice] = useState(false);
    const form = useForm({
        mode: 'onSubmit',
        reValidateMode: 'onSubmit',
        resolver: zodResolver(signinSchema),
        defaultValues: { email: '', password: '' },
    });

    const clearNotice = () => setNotice(false);
    const showNotice = () => setNotice(true);
    const submit = form.handleSubmit(showNotice, clearNotice);

    return {
        notice,
        submit,
        clearNotice,
        control: form.control,
        clearErrors: form.clearErrors,
        isSubmitting: form.formState.isSubmitting,
    };
}
