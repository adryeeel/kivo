import { useRef, useState, useEffect } from 'react';

export function useSignupFlow() {
    const [step, setStep] = useState<'invite' | 'account' | 'profile'>('invite');
    const titleRef = useRef<HTMLHeadingElement>(null);
    const previousStep = useRef(step);
    const verifyInvite = () => setStep('account');
    const confirmRegistration = () => setStep('profile');
    const editInvite = () => setStep('invite');

    useEffect(() => {
        if (previousStep.current !== step) {
            previousStep.current = step;
            titleRef.current?.focus();
        }
    }, [step]);

    return { step, titleRef, editInvite, verifyInvite, confirmRegistration };
}
