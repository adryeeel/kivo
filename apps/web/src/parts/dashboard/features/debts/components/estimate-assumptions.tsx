import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function EstimateAssumptions({ open, onOpenChange }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>How estimates work</DialogTitle>
                    <DialogDescription>
                        For each simulated month, interest is the opening balance × nominal annual
                        rate ÷ 12, rounded to cents. Payments happen at month-end.
                    </DialogDescription>
                </DialogHeader>
                <div className='text-muted-foreground flex flex-col gap-3 text-sm leading-6'>
                    <p>
                        Minimums are paid on every active debt. Extra money follows your selected
                        order, rolling into the next debt as soon as one is cleared.
                    </p>
                    <p>
                        Rates and minimum amounts stay fixed. The estimate excludes new spending,
                        fees, insurance, taxes, promotional-rate expiry, and early-repayment
                        charges.
                    </p>
                    <p>
                        Credit cards often use daily balances and lender-specific minimums. Actual
                        statements can differ. Updating a balance replaces the sample snapshot; it
                        does not record a payment or interest charge in your expense ledger.
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    );
}
