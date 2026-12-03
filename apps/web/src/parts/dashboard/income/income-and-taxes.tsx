import type { DashboardData } from '@dashboard/finance';
import { HouseholdContributions, type ContributionSummary } from '@dashboard/contributions';

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@kivo/ui/primitive/collapsible';

import { IncomeList } from './components/income-list';
import { TaxNotices } from './components/tax-notices';
import { IncomeSummary } from './components/income-summary';
import type { Income, TaxNotice, TaxPayment } from './helpers/income';

interface Props {
    data: DashboardData;
    contributions: ContributionSummary;
    month: string;
    reviewNoticeId?: string;
    onSave: (income: Income) => void;
    onNotice: (notice: TaxNotice) => void;
    onPayment: (noticeId: string, payment: TaxPayment) => void;
    onContribution: (amountMinor: number) => void;
}

export function IncomeAndTaxes({
    data,
    month,
    onSave,
    onNotice,
    onPayment,
    contributions,
    onContribution,
    reviewNoticeId,
}: Props) {
    return (
        <div className='flex min-w-0 flex-col gap-5'>
            <IncomeSummary data={data} month={month} />
            <div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]'>
                <div className='flex min-w-0 flex-col gap-5'>
                    <IncomeList data={data} month={month} onSave={onSave} />
                    <TaxNotices
                        data={data}
                        reviewNoticeId={reviewNoticeId}
                        onNotice={onNotice}
                        onPayment={onPayment}
                    />
                </div>
                <div className='flex min-w-0 flex-col gap-5'>
                    <HouseholdContributions summary={contributions} onChange={onContribution} />
                    <Collapsible className='bg-card rounded-xl border px-4'>
                        <CollapsibleTrigger>About these totals</CollapsibleTrigger>
                        <CollapsibleContent className='text-muted-foreground flex flex-col gap-3 border-t py-3 text-sm leading-6'>
                            <p>
                                Salary SS and IRS deducted on a payslip are already withheld.
                                Self-employed SS contributions and IRS assessments can require
                                separate payments.
                            </p>
                            <p>
                                IRS withholding is not your final annual tax liability. Amounts here
                                come from your payslip, receipt, or notice. Kivo does not apply a
                                universal tax rate.
                            </p>
                            <p>
                                After SS/IRS is not a bank balance and excludes other payroll
                                adjustments. These records do not add expenses or change family
                                balances.
                            </p>
                        </CollapsibleContent>
                    </Collapsible>
                </div>
            </div>
        </div>
    );
}
