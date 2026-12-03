import type { DashboardData } from '@dashboard/finance';
import { HouseholdContributions, type ContributionSummary } from '@dashboard/contributions';

import { IncomeList } from './components/income-list';
import { TaxNotices } from './components/tax-notices';
import { IncomeSummary } from './components/income-summary';
import type { Income, TaxNotice, TaxPayment } from './helpers/income';

interface Props {
    data: DashboardData;
    contributions: ContributionSummary;
    month: string;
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
}: Props) {
    return (
        <div className='flex min-w-0 flex-col gap-5'>
            <IncomeSummary data={data} month={month} />
            <div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]'>
                <div className='flex min-w-0 flex-col gap-5'>
                    <IncomeList data={data} month={month} onSave={onSave} />
                    <TaxNotices data={data} onNotice={onNotice} onPayment={onPayment} />
                </div>
                <div className='flex min-w-0 flex-col gap-5'>
                    <HouseholdContributions summary={contributions} onChange={onContribution} />
                    <details className='text-muted-foreground rounded-xl border px-4 py-2 text-sm leading-6'>
                        <summary className='text-foreground focus-visible:outline-ring cursor-pointer py-2 font-medium outline-offset-2 pointer-coarse:py-3'>
                            About these totals
                        </summary>
                        <div className='mt-3 flex flex-col gap-3'>
                            <p>
                                Salary SS and IRS deducted on a payslip are already withheld.
                                Self-employed SS contributions and IRS assessments can require
                                separate payments.
                            </p>
                            <p>
                                IRS withholding is not your final annual tax liability. Amounts here
                                come from your payslip, receipt, or notice; no universal tax rate is
                                applied.
                            </p>
                            <p>
                                After SS/IRS is not a bank balance and excludes other payroll
                                adjustments. These records do not add expenses or change family
                                balances.
                            </p>
                        </div>
                    </details>
                </div>
            </div>
        </div>
    );
}
