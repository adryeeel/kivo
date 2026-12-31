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
                <div className='bg-muted/50 flex flex-col gap-2 rounded-xl p-4'>
                    <h3 className='font-semibold'>Find a receipt</h3>
                    <p className='text-muted-foreground leading-relaxed'>
                        Open Search or press Ctrl K or ⌘ K. Search by name, category, payer or date
                        across all months in this space.
                    </p>
                    <h3 className='mt-2 font-semibold'>Plan your savings</h3>
                    <p className='text-muted-foreground leading-relaxed'>
                        Choose a time frame in Goals or Savings to see how much to set aside each
                        month. Trying a different time frame leaves saved amounts unchanged.
                    </p>
                </div>
                <DialogFooter>
                    <Button variant='outline' onClick={reset}>
                        Reset sample data
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
