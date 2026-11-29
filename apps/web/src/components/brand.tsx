import Image from 'next/image';

import { cn } from '@kivo/ui/lib/utils';

interface Props {
    className?: string;
}

export function Brand({ className }: Props) {
    return (
        <span className={cn('text-foreground inline-flex items-center gap-2', className)}>
            <Image
                src='/brand/kivo-mark.svg'
                alt=''
                width={28}
                height={24}
                className='justify-self-center dark:brightness-0 dark:invert'
            />
            <span className='font-heading text-2xl leading-none font-bold tracking-[-0.045em]'>
                kivo
            </span>
        </span>
    );
}
