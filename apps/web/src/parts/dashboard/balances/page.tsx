'use client';

import { usePreviewSpace } from '@dashboard/preview';
import { ViewHeader } from '@dashboard/shell/view-header';
import type { DashboardPageProps } from '@dashboard/route-page';

import { Balances } from './balances';

export function BalancesPage({ hub, month }: DashboardPageProps) {
    const { data } = usePreviewSpace(hub);
    return (
        <>
            <ViewHeader data={data} month={month} description='A clear picture of who owes whom.' />
            <div className='max-w-xl'>
                <Balances data={data} expanded />
            </div>
        </>
    );
}
