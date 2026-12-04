import { cn } from '@kivo/ui/lib/utils';

interface Props {
    name: string;
    markSrc: string;
    className?: string;
}

export function Brand({ name, markSrc, className }: Props) {
    return (
        <span className={cn('text-foreground inline-flex items-center gap-2', className)}>
            <img
                src={markSrc}
                alt=''
                width={28}
                height={24}
                className='justify-self-center dark:brightness-0 dark:invert'
            />
            <span className='font-heading text-2xl leading-none font-bold tracking-[-0.045em]'>
                {name}
            </span>
        </span>
    );
}
