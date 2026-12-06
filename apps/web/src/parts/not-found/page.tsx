import Link from 'next/link';
import Image from 'next/image';

import { Brand } from '@kivo/ui/internal/brand';
import { ThemeSwitch } from '@kivo/ui/internal/theme';
import { PreviewBanner } from '@kivo/ui/internal/preview';
import { buttonVariants } from '@kivo/ui/primitive/button';

import { SITE } from '@/const/site';

export function NotFoundPage() {
    return (
        <div className='bg-background flex min-h-svh min-w-0 flex-col'>
            <PreviewBanner>{SITE.previewNotice}</PreviewBanner>
            <header className='mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4 sm:px-10'>
                <Link
                    href='/'
                    aria-label='Kivo home'
                    className='inline-flex min-h-11 items-center rounded-md'
                >
                    <Brand name={SITE.wordmark} markSrc={SITE.brandMark} />
                </Link>
                <ThemeSwitch compact />
            </header>
            <main className='mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-7 px-6 pt-6 pb-12 text-center sm:gap-9 sm:px-10 sm:py-12'>
                <div className='flex flex-col items-center gap-3'>
                    <p className='text-muted-foreground text-sm font-medium tabular-nums'>
                        Error 404
                    </p>
                    <h1 className='font-heading text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-6xl'>
                        Page not found.
                    </h1>
                    <p className='text-muted-foreground max-w-md text-base leading-7 text-pretty'>
                        This link may be out of date, or the page may have moved.
                    </p>
                </div>
                <div className='relative aspect-[5/2] w-full overflow-hidden rounded-2xl bg-[#16382c] sm:rounded-3xl'>
                    <Image
                        src='/brand/kivo-not-found.webp'
                        alt=''
                        fill
                        unoptimized
                        className='object-cover'
                    />
                </div>
                <div className='flex flex-wrap items-center justify-center gap-3'>
                    <Link href='/' className={buttonVariants()}>
                        Go to home
                    </Link>
                    <Link href='/family' className={buttonVariants({ variant: 'outline' })}>
                        Explore the demo
                    </Link>
                </div>
            </main>
        </div>
    );
}
