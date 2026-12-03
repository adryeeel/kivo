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

export const navigation = {
    goals: { id: 'goals', label: 'Goals', icon: TargetIcon },
    debts: { id: 'debts', label: 'Debts', icon: CreditCardIcon },
    savings: { id: 'savings', label: 'Savings', icon: PiggyBankIcon },
    balances: { id: 'balances', icon: WalletIcon, label: 'Balances' },
    income: { id: 'income', icon: BanknoteIcon, label: 'Income & taxes' },
    expenses: { id: 'expenses', label: 'Expenses', icon: ReceiptTextIcon },
    overview: { id: 'overview', label: 'Overview', icon: LayoutDashboardIcon },
    insights: { id: 'insights', label: 'Insights', icon: ChartNoAxesCombinedIcon },
} as const;

export type View = keyof typeof navigation;

export const navigationGroupsByHub = {
    family: [
        [navigation.overview, navigation.expenses, navigation.balances],
        [navigation.goals, navigation.insights],
    ],
    personal: [
        [navigation.overview, navigation.expenses, navigation.savings],
        [navigation.income, navigation.debts, navigation.insights],
    ],
};

export const navigationByHub = {
    family: navigationGroupsByHub.family.flat(),
    personal: navigationGroupsByHub.personal.flat(),
};

export const categoryIcons = {
    Home: HouseIcon,
    Utilities: ZapIcon,
    Dining: UtensilsIcon,
    Other: ReceiptTextIcon,
    Transport: TrainFrontIcon,
    Groceries: ShoppingBasketIcon,
};

export type PaymentReview = { view: 'debts'; month: string } | { view: 'income'; noticeId: string };
