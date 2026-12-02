import { Dialog, DialogTitle, DialogContent, DialogDescription } from '@kivo/ui/primitive/dialog';

import { LoginForm } from '@/parts/login/form';

interface Props {
    open: boolean;
    forSpaces?: boolean;
    onOpenChange: (open: boolean) => void;
    finalFocus: () => HTMLElement | null;
}

export function DashboardSignIn({ open, forSpaces, finalFocus, onOpenChange }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent finalFocus={finalFocus} className='wrap-anywhere'>
                <DialogTitle className={forSpaces ? undefined : 'sr-only'}>
                    {forSpaces ? 'Manage or create spaces' : 'Sign in'}
                </DialogTitle>
                <DialogDescription className='min-h-8 pr-10 [@media(pointer:coarse)]:min-h-11'>
                    {forSpaces && 'Sign in to create a space or manage the spaces you belong to. '}
                    Preview only. Don’t enter real credentials.
                </DialogDescription>
                <LoginForm showIntro={!forSpaces} />
            </DialogContent>
        </Dialog>
    );
}
