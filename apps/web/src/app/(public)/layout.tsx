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
            <PreviewBanner>
                Preview: sample data only. Account actions aren’t connected yet. Don’t enter real
                credentials.
            </PreviewBanner>
            <header className={styles.header}>
                <Link href='/' aria-label='Kivo home' className={styles.homeLink}>
                    <Brand name={SITE.wordmark} markSrc={SITE.brandMark} />
                </Link>
                <ThemeSwitch />
            </header>
            {children}
        </div>
    );
}
