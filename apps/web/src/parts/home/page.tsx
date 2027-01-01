import Link from 'next/link';

import { buttonVariants } from '@kivo/ui/primitive/button';
import { ArrowRightIcon, LockKeyholeIcon } from '@kivo/ui/icons/symbols';

import { FamilyPreview } from '@/parts/home/preview';

import styles from './page.module.css';

export function HomePage() {
    return (
        <main className='flex min-w-0 items-center px-5 pt-9 pb-24 sm:px-10 lg:px-16 lg:pt-6 lg:pb-[18vh]'>
            <div className={styles.coast} aria-hidden='true' />
            <div className='mx-auto grid w-full max-w-[74rem] items-center gap-[clamp(13rem,42vw,18rem)] lg:grid-cols-[1.25fr_1fr] lg:gap-10 xl:gap-14'>
                <div
                    className={`${styles.enter} flex min-w-0 flex-col items-center gap-6 text-center lg:items-start lg:text-left`}
                >
                    <h1 className='font-heading max-w-full text-[clamp(2.35rem,9.7vw,4.5rem)] leading-[1.08] font-bold tracking-[-0.052em] wrap-anywhere lg:text-[clamp(3.2rem,5.25vw,4.65rem)]'>
                        Family money, <span className='text-primary block'>clearer together.</span>
                    </h1>
                    <p className='max-w-[27rem] text-base leading-relaxed text-pretty text-[#405550] sm:text-lg dark:text-[#d1e1dc]'>
                        Track shared expenses, split costs and save for family goals. Keep your
                        personal finances private.
                    </p>
                    <div className='mt-1 flex max-w-full flex-wrap justify-center gap-3 lg:justify-start'>
                        <Link
                            href='/family'
                            className={buttonVariants({
                                className:
                                    'min-h-12 rounded-full px-4 sm:px-6 has-data-[icon=inline-end]:pr-3 sm:has-data-[icon=inline-end]:pr-5 gap-2 sm:gap-3 max-w-full whitespace-normal sm:text-base',
                            })}
                        >
                            Explore the demo{' '}
                            <ArrowRightIcon aria-hidden='true' data-icon='inline-end' />
                        </Link>
                        <Link
                            href='/personal'
                            className={buttonVariants({
                                variant: 'outline',
                                className:
                                    'bg-card/90 dark:bg-card min-h-12 rounded-full px-3 sm:px-5 gap-2 max-w-full whitespace-normal',
                            })}
                        >
                            <LockKeyholeIcon aria-hidden='true' />
                            Personal demo
                        </Link>
                    </div>
                </div>
                <FamilyPreview />
            </div>
        </main>
    );
}
