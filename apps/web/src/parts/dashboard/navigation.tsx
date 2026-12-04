'use client';

import Link from 'next/link';
import type { Route } from 'next';
import type { Hub, Category } from '@dashboard/model';
import { usePreviewPaymentReview } from '@dashboard/preview';
import { useContext, createContext, type ComponentProps } from 'react';

import { cn } from '@kivo/ui/lib/utils';
import { buttonVariants } from '@kivo/ui/primitive/button';

import { type View, dashboardHref } from './routes';

interface DashboardNavigation {
    hub: Hub;
    view: View;
    month: string;
    defaultMonth: string;
    push: (href: Route) => void;
    replace: (href: Route) => void;
    followLink?: (href: Route) => void;
}

export const DashboardNavigationContext = createContext<DashboardNavigation | null>(null);

export function useDashboardNavigation() {
    const navigation = useContext(DashboardNavigationContext);
    if (!navigation) throw new Error('Missing dashboard navigation provider.');

    const href = (
        view: View,
        {
            month,
            category,
            hub = navigation.hub,
        }: { hub?: Hub; month?: string; category?: Category | 'all' } = {},
    ) => {
        const selectedMonth = month ?? (hub === navigation.hub ? navigation.month : undefined);
        return dashboardHref(
            hub,
            view,
            hub === navigation.hub && selectedMonth === navigation.defaultMonth
                ? undefined
                : selectedMonth,
            category,
        );
    };

    return { ...navigation, href };
}

export function DashboardLink({
    href,
    onNavigate,
    ...props
}: Omit<ComponentProps<typeof Link>, 'href'> & { href: Route }) {
    const followLink = useContext(DashboardNavigationContext)?.followLink;
    const preview = usePreviewPaymentReview();
    return (
        <Link
            {...props}
            href={href}
            onNavigate={(event) => {
                preview?.setPaymentReview();
                onNavigate?.(event);
                if (followLink) {
                    event.preventDefault();
                    followLink(href);
                }
            }}
        />
    );
}

export function DashboardButtonLink({
    size,
    variant,
    className,
    ...props
}: ComponentProps<typeof DashboardLink> & NonNullable<Parameters<typeof buttonVariants>[0]>) {
    return (
        <DashboardLink className={cn(buttonVariants({ size, variant, className }))} {...props} />
    );
}
