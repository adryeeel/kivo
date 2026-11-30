import { ChevronDownIcon } from '@kivo/ui/icons/symbols';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@kivo/ui/primitive/collapsible';

export function EstimateAssumptions({ compact = false }: { compact?: boolean }) {
    const explanation = (
        <div className='text-muted-foreground flex flex-col gap-3 text-sm leading-6'>
            <p>
                Each month, Kivo applies the annual rate ÷ 12 to the opening balance, rounds the
                interest to cents, and applies payments at month-end.
            </p>
            <p>
                Every active debt gets its minimum payment. Extra money follows your selected order
                and rolls into the next debt when one is paid off.
            </p>
            <p>
                The estimate uses fixed rates and minimums. Fees, new spending, insurance, taxes,
                rate changes, and early-repayment charges are excluded. Lenders may calculate
                interest and minimums differently.
            </p>
            <p>Updating a balance replaces the sample snapshot without creating a ledger entry.</p>
        </div>
    );

    return compact ? (
        <Collapsible className='bg-card rounded-xl border px-4 xl:hidden'>
            <CollapsibleTrigger className='group flex min-h-11 w-full items-center justify-between gap-2 py-3 text-left text-sm font-medium'>
                How estimates work
                <ChevronDownIcon
                    aria-hidden='true'
                    className='text-muted-foreground size-4 shrink-0 group-aria-expanded:rotate-180'
                />
            </CollapsibleTrigger>
            <CollapsibleContent
                render={<section />}
                aria-label='Debt estimate assumptions'
                className='border-t py-3'
            >
                {explanation}
            </CollapsibleContent>
        </Collapsible>
    ) : (
        <aside
            aria-label='Debt estimate assumptions'
            className='bg-card hidden rounded-xl border p-4 xl:block'
        >
            <h2 className='font-heading mb-3 font-semibold'>How estimates work</h2>
            {explanation}
        </aside>
    );
}
