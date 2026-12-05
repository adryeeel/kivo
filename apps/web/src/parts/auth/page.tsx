import Link from 'next/link';

import { Brand } from '@kivo/ui/internal/brand';
import { ThemeSwitch } from '@kivo/ui/internal/theme';
import { ArrowRightIcon } from '@kivo/ui/icons/symbols';
import { PreviewBanner } from '@kivo/ui/internal/preview';

import { SITE } from '@/const/site';

import { SigninForm } from './signin';
import { SignupFlow } from './signup/signup-flow';
import { AuthHeading } from './components/auth-heading';
import { AuthPreview } from './components/auth-preview';

interface Props {
    mode?: 'signin' | 'signup';
}

export function AuthPage({ mode = 'signin' }: Props) {
    const isSignin = mode === 'signin';

    return (
        <div className='bg-card grid min-h-svh min-w-0 grid-rows-[auto_1fr]'>
            <PreviewBanner>{SITE.previewNotice}</PreviewBanner>
            <div className='grid min-w-0 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]'>
                <div className='grid min-w-0 grid-rows-[auto_1fr_auto]'>
                    <header className='flex min-w-0 flex-wrap items-center justify-between gap-3 px-6 py-5 sm:px-10 lg:px-11 lg:py-7'>
                        <Link
                            href='/'
                            aria-label='Kivo home'
                            className='focus-visible:outline-ring inline-flex min-h-11 items-center rounded-md outline-offset-4'
                        >
                            <Brand name={SITE.wordmark} markSrc={SITE.brandMark} />
                        </Link>
                        <ThemeSwitch compact />
                    </header>
                    <main className='mx-auto flex w-full max-w-[27rem] min-w-0 flex-col justify-center gap-6 px-6 py-8 sm:px-8 sm:py-12'>
                        {isSignin ? (
                            <>
                                <AuthHeading
                                    title='Welcome home.'
                                    description='Sign in to your Kivo account.'
                                />
                                <SigninForm />
                            </>
                        ) : (
                            <SignupFlow />
                        )}
                        <p className='text-muted-foreground border-border/70 border-t pt-5 text-sm leading-6'>
                            {isSignin ? 'New to Kivo? ' : 'Already have an account? '}
                            <Link
                                href={isSignin ? '/auth/signup' : '/auth/signin'}
                                className='text-primary focus-visible:outline-ring rounded-sm font-semibold underline decoration-current/40 underline-offset-4 outline-offset-4 hover:decoration-current'
                            >
                                {isSignin ? 'Create an account' : 'Sign in'}
                            </Link>
                        </p>
                    </main>
                    <footer className='px-6 pb-5 sm:px-10 lg:px-11 lg:pb-7'>
                        <Link
                            href='/dashboard'
                            className='text-muted-foreground hover:text-foreground focus-visible:outline-ring inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium underline-offset-4 hover:underline'
                        >
                            Explore the demo
                            <ArrowRightIcon aria-hidden='true' className='size-4 shrink-0' />
                        </Link>
                    </footer>
                </div>
                <AuthPreview />
            </div>
        </div>
    );
}
