import { useState } from 'react';
import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { IncomeAndTaxes } from '../../income-and-taxes';
import { recordTaxPayment } from '../../helpers/income';
import { AddIncome } from '../../components/add-income';
import { mockDashboard } from '../../../preview/mock-data';
import { mockPersonalDashboard } from '../../../preview/personal-data';
import { getContributionSummary } from '../../../contributions/summary';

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
