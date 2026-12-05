import type { Ref } from 'react';

interface Props {
    title: string;
    description: string;
    titleRef?: Ref<HTMLHeadingElement>;
}

export function AuthHeading({ title, titleRef, description }: Props) {
    return (
        <div className='space-y-3'>
            <h1
                ref={titleRef}
                tabIndex={titleRef ? -1 : undefined}
                className='font-heading text-3xl leading-[1.12] font-semibold tracking-[-0.045em] text-balance wrap-anywhere outline-none sm:text-[2.75rem]'
            >
                {title}
            </h1>
            <p className='text-muted-foreground leading-relaxed'>{description}</p>
        </div>
    );
}
