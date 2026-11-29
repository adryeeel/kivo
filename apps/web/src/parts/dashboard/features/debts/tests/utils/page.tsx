import { useState } from 'react';
import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { Debts } from '../../debts';
import { AddDebt } from '../../components/add-debt';
import { mockPersonalDashboard } from '../../../../const/personal-data';

function DebtSubject() {
    const [data, setData] = useState(() => structuredClone(mockPersonalDashboard));

    return (
        <>
            <AddDebt
                disabled={data.debts.length >= 50}
                onSave={(debt) =>
                    setData((current) => ({ ...current, debts: [...current.debts, debt] }))
                }
            />
            <Debts
                data={data}
                onSave={(debt) =>
                    setData((current) => ({
                        ...current,
                        debts: current.debts.map((item) => (item.id === debt.id ? debt : item)),
                    }))
                }
                onPlanChange={(debtPlan) => setData((current) => ({ ...current, debtPlan }))}
            />
        </>
    );
}

export function renderDebts() {
    return render(<DebtSubject />, { wrapper: ThemeProvider });
}
