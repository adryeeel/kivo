import type { ComponentProps } from 'react';

type Props = ComponentProps<'a'> & {
    onNavigate?: (event: { preventDefault: () => void }) => void;
};

export function LinkMock({ href, onClick, children, onNavigate, ...props }: Props) {
    return (
        <a
            href={href}
            {...props}
            onClick={(event) => {
                onClick?.(event);
                if (
                    !event.defaultPrevented &&
                    !event.metaKey &&
                    !event.ctrlKey &&
                    !event.shiftKey &&
                    !event.altKey
                ) {
                    onNavigate?.({ preventDefault: () => event.preventDefault() });
                }
            }}
        >
            {children}
        </a>
    );
}
