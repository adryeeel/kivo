import type { DebtMonth } from '@dashboard/debts/helpers/debt';

import { Label } from '@kivo/ui/primitive/label';
import { Checkbox } from '@kivo/ui/primitive/checkbox';

export function PaymentDetails({
    id,
    paid,
    money,
    payment,
    onChange,
    paidCount,
    scheduled,
    debtNames,
}: {
    id: string;
    paid: string[];
    paidCount: number;
    payment: DebtMonth;
    scheduled: DebtMonth['payments'];
    money: (amount: number) => string;
    debtNames: Map<string, string>;
    onChange: (debtId: string, checked: boolean) => void;
}) {
    const unpaid = scheduled.reduce(
        (sum, item) => sum + (paid.includes(item.debtId) ? 0 : item.paymentMinor),
        0,
    );

    return (
        <div className='flex flex-col gap-3'>
            <dl className='grid grid-cols-2 gap-3 text-xs @3xl:hidden'>
                {[
                    { label: 'Principal', amount: payment.paymentMinor - payment.interestMinor },
                    { label: 'Interest', amount: payment.interestMinor },
                ].map(({ label, amount }) => (
                    <div key={label} className='flex min-w-0 flex-wrap items-baseline gap-x-1.5'>
                        <dt className='text-muted-foreground'>{label}</dt>
                        <dd className='font-medium wrap-anywhere'>{money(amount)}</dd>
                    </div>
                ))}
            </dl>
            <fieldset aria-labelledby={`${id}-heading`} className='min-w-0'>
                <div className='flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b pb-2'>
                    <div>
                        <p id={`${id}-heading`} className='font-medium'>
                            Payment by debt
                        </p>
                        <p className='text-muted-foreground text-xs'>
                            {paidCount} of {scheduled.length} paid
                        </p>
                    </div>
                    <p className='text-muted-foreground text-xs'>
                        Still to pay{' '}
                        <strong className='text-foreground font-medium'>{money(unpaid)}</strong>
                    </p>
                </div>
                <div className='divide-y'>
                    {scheduled.map(({ debtId, paymentMinor }) => {
                        const name = debtNames.get(debtId) ?? debtId;
                        const checkboxId = `${id}-${debtId}`;
                        return (
                            <Label
                                key={debtId}
                                htmlFor={checkboxId}
                                className='hover:bg-muted/50 min-h-11 cursor-pointer gap-2.5 py-2 leading-snug'
                            >
                                <Checkbox
                                    id={checkboxId}
                                    aria-label={`Mark ${name} paid`}
                                    checked={paid.includes(debtId)}
                                    onCheckedChange={(checked) => onChange(debtId, checked)}
                                />
                                <span className='min-w-0 flex-1 wrap-anywhere'>{name}</span>
                                <span className='shrink-0'>{money(paymentMinor)}</span>
                            </Label>
                        );
                    })}
                </div>
            </fieldset>
        </div>
    );
}
