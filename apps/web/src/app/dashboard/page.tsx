import { redirect } from 'next/navigation';

import { dashboardHref } from '@/parts/dashboard/routes';

export default function Page() {
    redirect(dashboardHref('family', 'overview'));
}
