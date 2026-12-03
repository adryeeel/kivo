import { redirect } from 'next/navigation';
import { dashboardHref } from '@dashboard/routes';

export default function Page() {
    redirect(dashboardHref('family', 'overview'));
}
