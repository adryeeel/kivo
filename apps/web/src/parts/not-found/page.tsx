import Link from 'next/link';
import Image from 'next/image';

import { Brand } from '@kivo/ui/internal/brand';
import { ThemeSwitch } from '@kivo/ui/internal/theme';
import { buttonVariants } from '@kivo/ui/primitive/button';

import { SITE } from '@/const/site';

export function NotFoundPage() {
    return (
        <div className='bg-background flex min-h-svh min-w-0 flex-col'>
            <header className='mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-10'>
                <Link
                    href='/'
                    aria-label='Kivo home'
                    className='inline-flex min-h-11 items-center rounded-md'
                >
                    <Brand name={SITE.wordmark} markSrc={SITE.brandMark} />
                </Link>
                <ThemeSwitch compact />
            </header>
            <main className='mx-auto flex w-full max-w-5xl flex-1 items-center px-4 pt-3 pb-12 sm:px-10 sm:pt-8'>
                <div className='dark text-foreground w-full overflow-hidden rounded-3xl bg-[#203628] text-center'>
                    <div className='relative z-10 flex flex-col items-center gap-4 px-5 pt-10 pb-3 sm:px-10 sm:pt-14'>
                        <p className='text-sm font-medium text-[#c5d8ca]'>Error 404</p>
                        <h1 className='font-heading text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl'>
                            Page not found.
                        </h1>
                        <p className='max-w-sm text-base leading-7 text-pretty text-[#dce7df]'>
                            The page may have moved. Check the address and try again.
                        </p>
                        <div className='mt-2 flex flex-wrap justify-center gap-3'>
                            <Link href='/' className={buttonVariants({ className: 'min-h-11' })}>
                                Go to home
                            </Link>
                            <Link
                                href='/family'
                                className={buttonVariants({
                                    variant: 'outline',
                                    className: 'min-h-11 border-white/40',
                                })}
                            >
                                Explore the demo
                            </Link>
                        </div>
                    </div>
                    <div className='relative -mt-2 aspect-[5/2] w-full sm:-mt-8'>
                        <Image
                            src='/brand/kivo-not-found.webp'
                            alt=''
                            fill
                            unoptimized
                            className='object-cover'
                        />
                        <div className='pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-[#203628] to-transparent' />
                    </div>
                </div>
            </main>
        </div>
    );
}
