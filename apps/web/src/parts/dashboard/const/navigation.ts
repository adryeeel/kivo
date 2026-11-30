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
    { id: 'overview', label: 'Overview', icon: LayoutDashboardIcon },
    { id: 'expenses', label: 'Expenses', icon: ReceiptTextIcon },
    { id: 'balances', icon: WalletIcon, label: 'Balances' },
    { id: 'goals', label: 'Goals', icon: TargetIcon },
    { id: 'budget', label: 'Budget', icon: PiggyBankIcon },
    { id: 'insights', label: 'Insights', icon: ChartNoAxesCombinedIcon },
    { id: 'debts', label: 'Debts', icon: CreditCardIcon },
    { id: 'income', icon: BanknoteIcon, label: 'Income & taxes' },
] as const;

export type View = (typeof navigation)[number]['id'];

export const navigationByHub = {
    personal: navigation.filter((item) => item.id !== 'balances' && item.id !== 'goals'),
    family: navigation.filter(
        (item) => item.id !== 'debts' && item.id !== 'income' && item.id !== 'budget',
    ),
};

export const categoryIcons = {
    Home: HouseIcon,
    Utilities: ZapIcon,
    Dining: UtensilsIcon,
    Other: ReceiptTextIcon,
    Transport: TrainFrontIcon,
    Groceries: ShoppingBasketIcon,
};
