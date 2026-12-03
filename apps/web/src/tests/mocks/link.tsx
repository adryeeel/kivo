import type { ComponentProps } from 'react';

type Props = ComponentProps<'a'> & {
    onNavigate?: (event: { preventDefault: () => void }) => void;
};

function Link({ href, onClick, children, onNavigate, ...props }: Props) {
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

export { Link as default };
