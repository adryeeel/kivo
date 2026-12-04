import type { Route } from 'next';
import type { Hub, Category } from '@dashboard/model';

import {
    ZapIcon,
    HouseIcon,
    WalletIcon,
    TargetIcon,
    BanknoteIcon,
    UtensilsIcon,
    PiggyBankIcon,
    CreditCardIcon,
    TrainFrontIcon,
    ReceiptTextIcon,
    ShoppingBasketIcon,
    LayoutDashboardIcon,
    ChartNoAxesCombinedIcon,
} from '@kivo/ui/icons/symbols';

export const navigation = [
    {
        month: true,
        dock: 'both',
        space: 'both',
        id: 'overview',
        label: 'Overview',
        icon: LayoutDashboardIcon,
    },
    {
        month: true,
        dock: 'both',
        space: 'both',
        id: 'expenses',
        label: 'Expenses',
        icon: ReceiptTextIcon,
    },
    {
        month: false,
        dock: 'none',
        id: 'balances',
        space: 'family',
        icon: WalletIcon,
        label: 'Balances',
    },
    {
        id: 'goals',
        month: false,
        dock: 'family',
        label: 'Goals',
        space: 'family',
        icon: TargetIcon,
    },
    {
        month: false,
        id: 'savings',
        label: 'Savings',
        dock: 'personal',
        space: 'personal',
        icon: PiggyBankIcon,
    },
    {
        month: true,
        dock: 'both',
        space: 'both',
        id: 'insights',
        label: 'Insights',
        icon: ChartNoAxesCombinedIcon,
    },
    {
        id: 'debts',
        month: false,
        dock: 'none',
        label: 'Debts',
        space: 'personal',
        icon: CreditCardIcon,
    },
    {
        month: true,
        id: 'income',
        dock: 'none',
        space: 'personal',
        icon: BanknoteIcon,
        label: 'Income & taxes',
    },
] as const;

export type View = (typeof navigation)[number]['id'];

export const categoryIcons = {
    Home: HouseIcon,
    Utilities: ZapIcon,
    Dining: UtensilsIcon,
    Other: ReceiptTextIcon,
    Transport: TrainFrontIcon,
    Groceries: ShoppingBasketIcon,
};

export function isHub(value: string | undefined): value is Hub {
    return value === 'family' || value === 'personal';
}

export function destinations(hub: Hub) {
    return navigation.filter(({ space }) => space === 'both' || space === hub);
}

export const navigationGroupsByHub = {
    family: [
        [destination('overview'), destination('expenses'), destination('balances')],
        [destination('goals'), destination('insights')],
    ],
    personal: [
        [destination('overview'), destination('expenses'), destination('savings')],
        [destination('income'), destination('debts'), destination('insights')],
    ],
};

export const navigationByHub = {
    family: destinations('family'),
    personal: destinations('personal'),
};

export function destination(view: View) {
    return navigation.find(({ id }) => id === view)!;
}

export function dashboardHref(
    hub: Hub,
    view: View,
    month?: string,
    category: Category | 'all' = 'all',
): Route {
    const query = new URLSearchParams();
    if (month && destination(view).month) query.set('month', month);
    if (view === 'expenses' && category !== 'all') query.set('category', category);
    const path = `/dashboard/${hub}${view === 'overview' ? '' : `/${view}`}`;
    return (query.size ? `${path}?${query}` : path) as Route;
}

export function matchDashboardPath(path: string) {
    const [, root, hub, segment, ...rest] = path.split('/');
    if (root !== 'dashboard' || !isHub(hub) || segment === 'overview' || rest.length) return null;
    const item = navigationByHub[hub].find(({ id }) => id === (segment ?? 'overview'));
    return item ? { hub, view: item.id } : null;
}

export type PaymentReview = { view: 'debts'; month: string } | { view: 'income'; noticeId: string };
