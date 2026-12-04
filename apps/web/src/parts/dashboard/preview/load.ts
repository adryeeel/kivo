import type { Hub } from '@dashboard/model';

import { mockDashboard } from './mock-data';
import type { DashboardSnapshot } from './snapshot';
import { mockPersonalDashboard } from './personal-data';

export async function loadDashboard(): Promise<DashboardSnapshot> {
    // shortcut: sample workspaces only; load the authorized workspace from the API before using real data.
    return structuredClone({ family: mockDashboard, personal: mockPersonalDashboard });
}

export function getPreviewPeriod(hub: Hub) {
    const { asOf, months } = hub === 'family' ? mockDashboard : mockPersonalDashboard;
    return { asOf, months };
}
