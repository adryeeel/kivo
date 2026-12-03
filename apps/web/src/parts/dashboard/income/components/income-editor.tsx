import type { Income } from '@dashboard/income/helpers/income';

import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { IncomeForm } from './income-form';

interface Props {
    income?: Income;
    open: boolean;
    month: string;
    asOf: string;
    currency: string;
    months: string[];
    onOpenChange: (open: boolean) => void;
    onSave: (income: Income) => void;
}

export function IncomeEditor({ open, income, ...props }: Props) {
    return (
        <Dialog open={open} onOpenChange={props.onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {income ? 'Update private income' : 'Add private income'}
                    </DialogTitle>
                    <DialogDescription>
                        Income and tax details stay in Personal. Enter actual payslip or receipt
                        amounts; this preview does not calculate statutory tax.
                    </DialogDescription>
                </DialogHeader>
                <IncomeForm open={open} income={income} {...props} />
            </DialogContent>
        </Dialog>
    );
}
