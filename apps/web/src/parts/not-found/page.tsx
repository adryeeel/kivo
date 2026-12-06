import Link from 'next/link';

import { Brand } from '@kivo/ui/internal/brand';
import { ThemeSwitch } from '@kivo/ui/internal/theme';
import { PreviewBanner } from '@kivo/ui/internal/preview';
import { buttonVariants } from '@kivo/ui/primitive/button';

import { SITE } from '@/const/site';

import { NotFoundIllustration } from './illustration';

export function NotFoundPage() {
    return (
        <div className='bg-card grid min-h-svh min-w-0 grid-rows-[auto_1fr]'>
            <PreviewBanner>{SITE.previewNotice}</PreviewBanner>
            <div className='grid min-w-0 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]'>
                <div className='grid min-w-0 grid-rows-[auto_1fr]'>
                    <header className='flex min-w-0 flex-wrap items-center justify-between gap-3 px-6 py-5 sm:px-10 lg:px-11 lg:py-7'>
                        <Link
                            href='/'
                            aria-label='Kivo home'
                            className='inline-flex min-h-11 items-center rounded-md'
                        >
                            <Brand name={SITE.wordmark} markSrc={SITE.brandMark} />
                        </Link>
                        <ThemeSwitch compact />
                    </header>
                    <main className='mx-auto flex w-full max-w-[30rem] min-w-0 flex-col justify-center gap-8 px-6 pt-4 pb-12 sm:px-10 sm:py-12 lg:px-8'>
                        <div className='lg:hidden'>
                            <NotFoundIllustration compact />
                        </div>
                        <div className='flex flex-col items-start gap-5'>
                            <p className='text-muted-foreground text-sm font-medium'>Error 404</p>
                            <h1 className='font-heading text-4xl leading-[1.08] font-semibold tracking-[-0.045em] text-balance sm:text-5xl xl:text-6xl'>
                                Page not found.
                            </h1>
                            <p className='text-muted-foreground max-w-sm text-base leading-7'>
                                A little off track? This link may be out of date, or the page may
                                have moved. Let’s get you back home.
                            </p>
                        </div>
                        <div className='flex flex-wrap items-center gap-3'>
                            <Link href='/' className={buttonVariants()}>
                                Go to home
                            </Link>
                            <Link href='/family' className={buttonVariants({ variant: 'outline' })}>
                                Explore the demo
                            </Link>
                        </div>
                    </main>
                </div>
                <div className='m-4 ml-0 hidden min-w-0 lg:grid'>
                    <NotFoundIllustration />
                </div>
            </div>
        </div>
    );
}
