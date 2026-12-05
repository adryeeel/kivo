'use client';

import { cn } from '@kivo/ui/lib/utils';
import { Button } from '@kivo/ui/primitive/button';

import { AuthHeading } from '../components/auth-heading';

import { InviteForm } from './invite-form';
import { SignupForm } from './signup-form';
import { OnboardingForm } from './onboarding-form';
import { useSignupFlow } from './hooks/use-signup-flow';

const steps = {
    profile: {
        title: 'What should we call you?',
        description: 'Choose the name you’d use in Kivo.',
    },
    account: {
        title: 'Create your account',
        description: 'Your invite code was accepted. Set up your sign-in details.',
    },
    invite: {
        title: 'Enter your invite code',
        description: 'Kivo is invite-only. Enter the six-digit code from your invitation.',
    },
} as const;

export function SignupFlow() {
    const { step, titleRef, editInvite, verifyInvite, confirmRegistration } = useSignupFlow();
    const { title, description } = steps[step];

    return (
        <>
            <div className='space-y-3'>
                {step === 'profile' ? (
                    <p className='text-muted-foreground text-sm'>Profile setup</p>
                ) : (
                    <div className='text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-2 text-sm'>
                        <span aria-hidden='true' className='flex gap-1'>
                            <span className='bg-primary h-0.5 w-4 rounded-full' />
                            <span
                                className={cn(
                                    'h-0.5 w-4 rounded-full',
                                    step === 'account' ? 'bg-primary' : 'bg-border',
                                )}
                            />
                        </span>
                        <span>
                            {step === 'invite'
                                ? 'Step 1 of 2 · Invitation'
                                : 'Step 2 of 2 · Account'}
                        </span>
                    </div>
                )}
                <AuthHeading title={title} description={description} titleRef={titleRef} />
            </div>
            {step === 'invite' && <InviteForm onAccepted={verifyInvite} />}
            {step === 'account' && (
                <div className='space-y-2'>
                    <SignupForm onConfirmed={confirmRegistration} />
                    <Button
                        type='button'
                        variant='link'
                        className='min-h-11 px-0'
                        onClick={editInvite}
                    >
                        Use a different code
                    </Button>
                </div>
            )}
            {step === 'profile' && <OnboardingForm />}
        </>
    );
}
