import { mockDashboard } from '@/parts/dashboard/const/mock-data';
import { mockPersonalDashboard } from '@/parts/dashboard/const/personal-data';

import type { DashboardSnapshot } from './finance';

export async function loadDashboard(): Promise<DashboardSnapshot> {
    // shortcut: sample workspaces only; load the authorized workspace from the API before using real data.
    return structuredClone({ family: mockDashboard, personal: mockPersonalDashboard });
}
