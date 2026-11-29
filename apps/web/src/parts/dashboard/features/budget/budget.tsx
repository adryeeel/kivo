import { HouseholdContributions } from '../contributions';
import type { DashboardData } from '../../helpers/finance';

import { MonthlyPlan } from './components/monthly-plan';

interface Props {
    data: DashboardData;
    family: DashboardData;
    month: string;
    onContribution: (amountMinor: number) => void;
}

export function Budget({ data, month, family, onContribution }: Props) {
    return (
        <>
            {data.workspace.kind === 'household' && (
                <HouseholdContributions data={data} month={month} onChange={onContribution} />
            )}
            <MonthlyPlan data={data} family={family} month={month} />
        </>
    );
}
