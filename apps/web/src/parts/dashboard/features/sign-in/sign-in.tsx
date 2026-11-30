import { Dialog, DialogTitle, DialogContent, DialogDescription } from '@kivo/ui/primitive/dialog';

import { LoginForm } from '@/parts/login/form';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    finalFocus: () => HTMLElement | null;
}

export function DashboardSignIn({ open, finalFocus, onOpenChange }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent finalFocus={finalFocus} className='wrap-anywhere'>
                <DialogTitle className='sr-only'>Sign in</DialogTitle>
                <DialogDescription className='min-h-8 pr-10 [@media(pointer:coarse)]:min-h-11'>
                    Preview only. Don’t enter real credentials.
                </DialogDescription>
                <LoginForm />
            </DialogContent>
        </Dialog>
    );
}
