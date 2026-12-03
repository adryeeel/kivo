import { useState } from 'react';
import { render } from 'vitest-browser-react';
import { Debts } from '@dashboard/debts/debts';
import { mockPersonalDashboard } from '@dashboard/preview/personal-data';

import { ThemeProvider } from '@kivo/ui/providers/theme';

function DebtSubject() {
    const [data, setData] = useState(() => structuredClone(mockPersonalDashboard));

    return (
        <Debts
            data={data}
            onSave={(debt) =>
                setData((current) => ({
                    ...current,
                    debts: current.debts.some((item) => item.id === debt.id)
                        ? current.debts.map((item) => (item.id === debt.id ? debt : item))
                        : [...current.debts, debt],
                }))
            }
            onPlanChange={(update) =>
                setData((current) => ({ ...current, debtPlan: update(current.debtPlan) }))
            }
        />
    );
}

export function renderDebts() {
    return render(<DebtSubject />, { wrapper: ThemeProvider });
}
