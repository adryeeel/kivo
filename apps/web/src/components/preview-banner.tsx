import { cn } from '@kivo/ui/lib/utils';

interface Props {
    subtle?: boolean;
}

export function PreviewBanner({ subtle = false }: Props) {
    return (
        <aside
            aria-label='Preview notice'
            className={cn(
                'px-6 text-center text-sm',
                subtle
                    ? 'bg-muted text-muted-foreground border-b py-1.5 pt-[max(0.375rem,env(safe-area-inset-top))] leading-5'
                    : 'bg-primary text-primary-foreground py-2 pt-[max(0.5rem,env(safe-area-inset-top))] leading-6',
            )}
        >
            {subtle ? (
                'Sample data only. Resets on reload.'
            ) : (
                <>
                    Preview: sample data only. Account actions aren’t connected yet. Don’t enter
                    real credentials.
                </>
            )}
        </aside>
    );
}
