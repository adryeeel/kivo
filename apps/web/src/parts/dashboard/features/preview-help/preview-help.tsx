import { Button } from '@kivo/ui/primitive/button';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onReset: () => void;
    finalFocus: () => HTMLElement | null;
}

export function PreviewHelp({ open, onReset, finalFocus, onOpenChange }: Props) {
    const reset = () => {
        onReset();
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent finalFocus={finalFocus} forceBackdrop>
                <DialogHeader>
                    <DialogTitle>About this preview</DialogTitle>
                    <DialogDescription>
                        Try Family and Personal spaces with sample data. Explore expenses, splits,
                        goals, and insights. Changes stay in this tab and reset on reload. Accounts
                        and payments aren’t connected.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant='outline' onClick={reset}>
                        Reset sample data
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
