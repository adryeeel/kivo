import Link from 'next/link';

import { SunIcon, ChevronRightIcon } from '@kivo/ui/icons/symbols';
import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';

export function PreviewGoal() {
    return (
        <div className='flex flex-col gap-3'>
            <h3>
                <Link
                    href='/family/goals'
                    className='hover:text-primary flex items-center gap-2 text-sm font-semibold'
                >
                    <SunIcon
                        className='size-5 shrink-0 text-amber-600 dark:text-amber-300'
                        aria-hidden='true'
                    />{' '}
                    A summer together
                    <ChevronRightIcon className='ml-auto size-4' aria-hidden='true' />
                </Link>
            </h3>
            <Progress
                value={740}
                max={2400}
                aria-valuetext='740 euros marked saved toward 2,400 euros'
            >
                <ProgressLabel className='text-muted-foreground text-[0.8125rem] font-normal'>
                    <span className='sr-only'>Summer goal: </span>€740 of €2,400 marked saved
                </ProgressLabel>
                <ProgressValue />
            </Progress>
        </div>
    );
}
