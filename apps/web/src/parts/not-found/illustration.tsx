import { cn } from '@kivo/ui/lib/utils';

import { SITE } from '@/const/site';

import styles from './page.module.css';

interface Props {
    compact?: boolean;
}

export function NotFoundIllustration({ compact = false }: Props) {
    return (
        <div
            aria-hidden='true'
            className={cn(styles.scene, compact ? styles.compact : styles.full)}
        >
            <div className={styles.receipt}>
                <p className={styles.receiptBrand}>{SITE.wordmark}</p>
                <div className={styles.rule} />
                <p className={styles.number}>404</p>
                <p className={styles.caption}>One page short.</p>
                <div className={styles.lines}>
                    <span />
                    <span />
                    <span />
                </div>
                <div className={styles.rule} />
                <p className={styles.note}>A fresh start is just a click away.</p>
            </div>
        </div>
    );
}
