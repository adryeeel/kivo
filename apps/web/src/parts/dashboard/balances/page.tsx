'use client';

import { ViewHeader } from '../shell/view-header';
import { usePreviewSpace } from '../preview/provider';
import type { DashboardPageProps } from '../route-page';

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
