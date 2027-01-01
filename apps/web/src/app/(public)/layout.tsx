import Link from 'next/link';
import type { ReactNode } from 'react';

import { Brand } from '@kivo/ui/internal/brand';
import { ThemeSwitch } from '@kivo/ui/internal/theme';
import { PreviewBanner } from '@kivo/ui/internal/preview';

import { SITE } from '@/const/site';

import styles from './layout.module.css';

export default function PublicLayout({ children }: { children: ReactNode }) {
    return (
        <div className={styles.frame}>
            <PreviewBanner>{SITE.previewNotice}</PreviewBanner>
            <header className={styles.header}>
                <Link href='/' aria-label='Kivo home' className={styles.homeLink}>
                    <Brand name={SITE.wordmark} markSrc={SITE.brandMark} />
                </Link>
                <div className='flex max-w-full items-center gap-2 sm:gap-4'>
                    <ThemeSwitch compact />
                    <Link
                        href='/signin'
                        className='bg-card/80 border-border hover:bg-card rounded-full border px-4 py-2 text-sm font-semibold'
                    >
                        Sign-in preview
                    </Link>
                </div>
            </header>
            {children}
        </div>
    );
}
