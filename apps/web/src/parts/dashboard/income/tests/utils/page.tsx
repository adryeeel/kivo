import { useState } from 'react';
import { render } from 'vitest-browser-react';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { IncomeAndTaxes } from '@dashboard/income/income-and-taxes';
import { recordTaxPayment } from '@dashboard/income/helpers/income';
import { AddIncome } from '@dashboard/income/components/add-income';
import { mockPersonalDashboard } from '@dashboard/preview/personal-data';
import { getContributionSummary } from '@dashboard/contributions/summary';

import { ThemeProvider } from '@kivo/ui/providers/theme';

function IncomeSubject() {
    const [data, setData] = useState(() => structuredClone(mockPersonalDashboard));
    const save = (income: (typeof data.income)[number]) =>
        setData((current) => ({
            ...current,
            income: [income, ...current.income.filter((item) => item.id !== income.id)],
        }));

    return (
        <>
            <AddIncome
                month='2026-11'
                months={data.months.map((item) => item.value)}
                asOf={data.asOf}
                currency={data.workspace.currency}
                onSave={save}
            />
            <IncomeAndTaxes
                data={data}
                contributions={getContributionSummary(mockDashboard, '2026-11')}
                month='2026-11'
                onSave={save}
                onNotice={(notice) =>
                    setData((current) => ({
                        ...current,
                        taxNotices: [...current.taxNotices, notice],
                    }))
                }
                onPayment={(id, payment) =>
                    setData((current) => ({
                        ...current,
                        taxNotices: current.taxNotices.map((notice) =>
                            notice.id === id
                                ? recordTaxPayment(notice, payment, current.asOf)
                                : notice,
                        ),
                    }))
                }
                onContribution={() => {}}
            />
        </>
    );
}

export function renderIncome() {
    return render(<IncomeSubject />, { wrapper: ThemeProvider });
}
