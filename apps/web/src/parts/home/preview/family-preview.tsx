import Link from 'next/link';

import { Separator } from '@kivo/ui/primitive/separator';
import { UsersIcon, ChevronRightIcon } from '@kivo/ui/icons/symbols';
import { Avatar, AvatarImage, AvatarGroup, AvatarFallback } from '@kivo/ui/primitive/avatar';

import { PreviewGoal } from './components/goal';
import { PreviewSummary } from './components/summary';
import { PreviewExpense } from './components/expense';

export function FamilyPreview() {
    return (
        <aside
            aria-label='Your family space'
            className='w-full max-w-[28rem] min-w-0 justify-self-center lg:justify-self-end'
        >
            <section
                aria-label='Household dashboard'
                className='bg-card/95 @container flex flex-col gap-5 rounded-3xl p-5 wrap-anywhere shadow-[0_18px_65px_-12px_#143e3640,0_4px_12px_#143e360d] ring-1 ring-black/5 backdrop-blur-md sm:p-7'
            >
                <div className='flex flex-wrap items-center justify-between gap-4'>
                    <div className='flex flex-wrap items-center gap-4'>
                        <span className='bg-primary/10 text-primary flex size-11 items-center justify-center rounded-lg'>
                            <UsersIcon aria-hidden='true' className='size-6' />
                        </span>
                        <div className='flex flex-col gap-1'>
                            <h2 className='font-heading text-lg font-semibold'>Our family</h2>
                            <p className='text-muted-foreground text-sm'>Shared space</p>
                        </div>
                    </div>
                    <AvatarGroup className='@max-[14rem]:*:data-[slot=avatar]:size-6'>
                        <Avatar size='lg'>
                            <AvatarImage src='/avatars/ana.webp' alt='Ana' width={80} height={80} />
                            <AvatarFallback>Ana</AvatarFallback>
                        </Avatar>
                        <Avatar size='lg'>
                            <AvatarImage
                                src='/avatars/alex.webp'
                                alt='You'
                                width={80}
                                height={80}
                            />
                            <AvatarFallback>You</AvatarFallback>
                        </Avatar>
                        <Avatar size='lg'>
                            <AvatarImage src='/avatars/leo.webp' alt='Leo' width={80} height={80} />
                            <AvatarFallback>Leo</AvatarFallback>
                        </Avatar>
                    </AvatarGroup>
                </div>
                <Separator />
                <div className='flex flex-col gap-4'>
                    <div className='flex flex-wrap items-center justify-between gap-3'>
                        <h3 className='text-sm font-semibold'>Monthly overview</h3>
                        <p className='text-muted-foreground text-sm'>November 2026</p>
                    </div>
                    <PreviewSummary />
                </div>
                <Separator />
                <div className='flex flex-col gap-4'>
                    <h3>
                        <Link
                            href='/family/expenses'
                            className='hover:text-primary flex items-center justify-between text-sm font-semibold'
                        >
                            Recent expenses
                            <ChevronRightIcon className='size-4' aria-hidden='true' />
                        </Link>
                    </h3>
                    <PreviewExpense />
                </div>
                <Separator />
                <PreviewGoal />
            </section>
        </aside>
    );
}
