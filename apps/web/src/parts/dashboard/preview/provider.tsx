'use client';

import type { PaymentReview } from '@dashboard/routes';
import type { Hub, DashboardData } from '@dashboard/model';
import { getContributionSummary } from '@dashboard/contributions/summary';
import { useState, useContext, createContext, type ReactNode } from 'react';

import type { DashboardSnapshot } from './snapshot';
import { getHouseholdShares } from './household-shares';

interface PreviewState {
    spaces: DashboardSnapshot;
    revision: number;
    paymentReview?: PaymentReview & { revision: number };
    setPaymentReview: (review?: PaymentReview) => void;
    clearNotice: () => void;
    update: (hub: Hub, change: (data: DashboardData) => DashboardData) => void;
    announce: (hub: Hub, message: string) => void;
    notice: { hub: Hub; message: string } | null;
    reset: (hub: Hub) => void;
}

const PreviewContext = createContext<PreviewState | null>(null);

export function PreviewProvider({
    children,
    initialData,
}: {
    initialData: DashboardSnapshot;
    children: ReactNode;
}) {
    const [spaces, setSpaces] = useState(initialData);
    const [revision, setRevision] = useState(0);
    const [paymentReview, setReview] = useState<PreviewState['paymentReview']>();
    const setPaymentReview = (review?: PaymentReview) =>
        setReview((previous) => review && { ...review, revision: (previous?.revision ?? 0) + 1 });
    const [notice, setNotice] = useState<PreviewState['notice']>(null);

    const update: PreviewState['update'] = (hub, change) => {
        setSpaces((current) => {
            const next = change(current[hub]);
            return next === current[hub] ? current : { ...current, [hub]: next };
        });
    };
    const announce: PreviewState['announce'] = (hub, message) => setNotice({ hub, message });
    const reset: PreviewState['reset'] = (hub) => {
        setSpaces(initialData);
        setPaymentReview();
        setRevision((value) => value + 1);
        announce(hub, 'Sample data reset.');
    };

    const clearNotice = () => setNotice(null);

    return (
        <PreviewContext.Provider
            value={{
                reset,
                spaces,
                update,
                notice,
                revision,
                announce,
                clearNotice,
                paymentReview,
                setPaymentReview,
            }}
        >
            {children}
        </PreviewContext.Provider>
    );
}

function usePreview() {
    const state = useContext(PreviewContext);
    if (!state) throw new Error('Missing dashboard preview provider.');
    return state;
}

export function usePreviewSpace(hub: Hub) {
    const { spaces, update, announce } = usePreview();
    return {
        data: spaces[hub],
        announce: (message: string) => announce(hub, message),
        update: (change: (data: DashboardData) => DashboardData) => update(hub, change),
    };
}

export function usePreviewShell(hub: Hub) {
    const { reset, spaces, notice, revision, clearNotice } = usePreview();
    const { members, workspace } = spaces[hub];
    const account = spaces.personal.members.find(
        ({ id }) => id === spaces.personal.currentMemberId,
    );
    return {
        account,
        revision,
        clearNotice,
        reset: () => reset(hub),
        space: { members, workspace },
        familyName: spaces.family.workspace.name,
        notice: notice?.hub === hub ? notice.message : undefined,
    };
}

export function usePreviewHouseholdShares(hub: Hub) {
    const { spaces } = usePreview();
    return hub === 'personal'
        ? getHouseholdShares(spaces.family.expenses, spaces[hub].currentMemberId)
        : {};
}

export function usePreviewHouseholdContributions(month: string) {
    return getContributionSummary(usePreview().spaces.family, month);
}

export function usePreviewPaymentReview() {
    const state = useContext(PreviewContext);
    return (
        state && { paymentReview: state.paymentReview, setPaymentReview: state.setPaymentReview }
    );
}
