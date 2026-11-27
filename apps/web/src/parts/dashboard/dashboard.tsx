'use client';

import { useRef, useState } from 'react';

import { Sheet } from '@kivo/ui/primitive/sheet';
import { Button } from '@kivo/ui/primitive/button';
import { Separator } from '@kivo/ui/primitive/separator';
import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';
import { TargetIcon, PiggyBankIcon, CalendarDaysIcon } from '@kivo/ui/icons/symbols';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Select,
    SelectItem,
    SelectValue,
    SelectGroup,
    SelectTrigger,
    SelectContent,
} from '@kivo/ui/primitive/select';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { PreviewBanner } from '@/components/preview-banner';

import { GoalCard } from './components/goals';
import type { View } from './const/navigation';
import { Expenses } from './components/expenses';
import { Insights } from './components/insights';
import { Balances } from './components/balances';
import { AddDebt } from './components/debt-editor';
import { recordTaxPayment } from './helpers/income';
import type { Debt, DebtPlan } from './helpers/debt';
import { AddExpense } from './components/add-expense';
import { AddIncome } from './components/income-editor';
import { Debts, DebtOverview } from './components/debts';
import { SpendingChart } from './components/spending-chart';
import { navigation, categoryIcons } from './const/navigation';
import { IncomeAndTaxes, IncomeOverview } from './components/income';
import type { Income, TaxNotice, TaxPayment } from './helpers/income';
import { HouseholdContributions } from './components/household-contributions';
import type { Hub, Expense, Category, DashboardSnapshot } from './helpers/finance';
import { categories, formatMoney, formatMonth, getBalances } from './helpers/finance';
import { DashboardHeader, DashboardSidebar, MobileNavigation } from './components/navigation';

interface Props {
    initialData: DashboardSnapshot;
}

export function Dashboard({ initialData }: Props) {
    // shortcut: preview changes live in memory; replace local writes with API mutations before production.
    const [spaces, setSpaces] = useState(initialData);
    const [hub, setHub] = useState<Hub>('family');
    const data = spaces[hub];
    const isPersonal = hub === 'personal';
    const [month, setMonth] = useState(initialData.family.asOf.slice(0, 7));
    const [view, setView] = useState<View>('overview');
    const [category, setCategory] = useState<Category | 'all'>('all');
    const [notice, setNotice] = useState('');
    const [help, setHelp] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const sidebarTrigger = useRef<HTMLButtonElement>(null);
    const helpTrigger = useRef<HTMLButtonElement | null>(null);
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const currentExpenses = data.expenses
        .filter((expense) => expense.date.startsWith(month))
        .toSorted((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    const previousDate = new Date(`${month}-01T12:00:00Z`);
    previousDate.setUTCMonth(previousDate.getUTCMonth() - 1);
    const previousMonth = previousDate.toISOString().slice(0, 7);
    const previousExpenses = data.expenses.filter((expense) =>
        expense.date.startsWith(previousMonth),
    );
    const total = currentExpenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const previousTotal = previousExpenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const familyExpenses = spaces.family.expenses.filter((expense) =>
        expense.date.startsWith(month),
    );
    const yourShare = (isPersonal ? familyExpenses : currentExpenses).reduce(
        (sum, expense) =>
            sum +
            (expense.shares.find((share) => share.memberId === data.currentMemberId)?.amountMinor ??
                0),
        0,
    );
    const balance = isPersonal ? 0 : getBalances(data)[data.currentMemberId];
    const budget = data.months.find((item) => item.value === month)?.budgetMinor ?? 0;
    const budgetSpent = isPersonal ? total + yourShare : total;
    const remaining = budget - budgetSpent;
    const breakdown = categories
        .map((name) => ({
            name,
            amount: currentExpenses
                .filter((expense) => expense.category === name)
                .reduce((sum, expense) => sum + expense.amountMinor, 0),
        }))
        .filter((item) => item.amount > 0)
        .toSorted((a, b) => b.amount - a.amount);

    const budgetBreakdown = isPersonal
        ? categories
              .map((name) => ({
                  name,
                  amount:
                      currentExpenses
                          .filter((expense) => expense.category === name)
                          .reduce((sum, expense) => sum + expense.amountMinor, 0) +
                      familyExpenses
                          .filter((expense) => expense.category === name)
                          .reduce(
                              (sum, expense) =>
                                  sum +
                                  (expense.shares.find(
                                      (share) => share.memberId === data.currentMemberId,
                                  )?.amountMinor ?? 0),
                              0,
                          ),
              }))
              .filter((item) => item.amount > 0)
              .toSorted((a, b) => b.amount - a.amount)
        : breakdown;

    const navigateHub = (nextHub: Hub, nextView: View) => {
        setHub(nextHub);
        setView(nextView);
        setCategory('all');
        if (nextHub !== hub) {
            setNotice('');
            setMonth(spaces[nextHub].asOf.slice(0, 7));
        }
        window.scrollTo({ top: 0 });
    };
    const navigate = (next: View) => {
        setView(next);
        setCategory('all');
        window.scrollTo({ top: 0 });
    };
    const saveExpense = (expense: Expense) => {
        setSpaces((current) => ({
            ...current,
            [hub]: { ...current[hub], expenses: [expense, ...current[hub].expenses] },
        }));
        setMonth(expense.date.slice(0, 7));
        setView('expenses');
        setCategory('all');
        setNotice(`Added “${expense.description}”. Sample changes reset on reload.`);
    };
    const saveDebt = (debt: Debt) => {
        setSpaces((current) => ({
            ...current,
            personal: {
                ...current.personal,
                debts: current.personal.debts.some((item) => item.id === debt.id)
                    ? current.personal.debts.map((item) => (item.id === debt.id ? debt : item))
                    : [...current.personal.debts, debt],
            },
        }));
        setNotice(`Saved “${debt.name}”. Sample changes reset on reload.`);
    };
    const saveDebtPlan = (plan: DebtPlan) => {
        setSpaces((current) => ({ ...current, personal: { ...current.personal, debtPlan: plan } }));
    };
    const saveIncome = (income: Income) => {
        setSpaces((current) => ({
            ...current,
            personal: {
                ...current.personal,
                income: current.personal.income.some((item) => item.id === income.id)
                    ? current.personal.income.map((item) => (item.id === income.id ? income : item))
                    : [income, ...current.personal.income],
            },
        }));
        setMonth(income.date.slice(0, 7));
        setNotice('Private income saved. Sample changes reset on reload.');
    };
    const saveTaxNotice = (taxNotice: TaxNotice) => {
        setSpaces((current) => ({
            ...current,
            personal: {
                ...current.personal,
                taxNotices: [...current.personal.taxNotices, taxNotice],
            },
        }));
        setNotice('Private tax notice saved. Sample changes reset on reload.');
    };
    const saveTaxPayment = (noticeId: string, payment: TaxPayment) => {
        setSpaces((current) => ({
            ...current,
            personal: {
                ...current.personal,
                taxNotices: current.personal.taxNotices.map((item) =>
                    item.id === noticeId
                        ? recordTaxPayment(item, payment, current.personal.asOf)
                        : item,
                ),
            },
        }));
        setNotice('Tax payment recorded in the sample tracker. No money was moved.');
    };
    const saveContribution = (amountMinor: number) => {
        setSpaces((current) => ({
            ...current,
            family: {
                ...current.family,
                contributions: [
                    ...current.family.contributions.filter(
                        (item) =>
                            item.month !== month ||
                            item.memberId !== current.family.currentMemberId,
                    ),
                    { month, amountMinor, memberId: current.family.currentMemberId },
                ],
            },
        }));
        setNotice(
            'Your agreed contribution is shared with the family. Income and taxes stay private.',
        );
    };
    const contribute = (goalId: string, amountMinor: number) => {
        setSpaces((current) => ({
            ...current,
            [hub]: {
                ...current[hub],
                goals: current[hub].goals.map((goal) =>
                    goal.id === goalId
                        ? { ...goal, savedMinor: goal.savedMinor + amountMinor }
                        : goal,
                ),
            },
        }));
        setNotice(`${money(amountMinor)} marked saved. Sample changes reset on reload.`);
    };

    return (
        <>
            <PreviewBanner subtle />
            <div className='min-h-[calc(100svh-2rem)] wrap-anywhere lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)]'>
                <a
                    href='#dashboard-main'
                    className='bg-background focus-visible:outline-ring sr-only fixed top-2 left-2 z-50 rounded-xl p-4 focus:not-sr-only'
                >
                    Skip to content
                </a>
                <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                    <DashboardSidebar
                        finalFocus={sidebarTrigger}
                        onClose={() => setSidebarOpen(false)}
                        spaces={spaces}
                        hub={hub}
                        view={view}
                        onNavigate={navigateHub}
                        onHelp={(trigger) => {
                            helpTrigger.current = trigger;
                            setHelp(true);
                        }}
                    />
                </Sheet>
                <div className='min-w-0'>
                    <DashboardHeader
                        data={data}
                        hub={hub}
                        view={view}
                        sidebarTrigger={sidebarTrigger}
                        onOpenSidebar={() => setSidebarOpen(true)}
                    />
                    <main
                        key={hub}
                        id='dashboard-main'
                        className='bg-muted/20 min-h-[calc(100svh-5.5rem)] px-4 pt-6 pb-28 sm:px-7 lg:pb-8'
                    >
                        <div className='mx-auto flex max-w-7xl flex-col gap-5'>
                            <div className='flex flex-wrap items-center justify-between gap-5'>
                                <div className='flex flex-col gap-1.5'>
                                    <h1 className='font-heading text-2xl font-semibold tracking-tight'>
                                        {view === 'overview'
                                            ? isPersonal
                                                ? 'Personal overview'
                                                : 'Family overview'
                                            : navigation.find((item) => item.id === view)?.label}
                                    </h1>
                                    <p
                                        className={
                                            view === 'overview'
                                                ? 'text-muted-foreground hidden text-sm leading-6 sm:block'
                                                : 'text-muted-foreground text-sm leading-6'
                                        }
                                    >
                                        {view === 'overview'
                                            ? isPersonal
                                                ? 'Your own expenses, in your own space.'
                                                : 'Your shared money, a little clearer.'
                                            : view === 'expenses'
                                              ? isPersonal
                                                  ? 'Private expenses, separate from the family.'
                                                  : 'Every shared expense, in one place.'
                                              : view === 'income'
                                                ? 'Private income. Shared home contributions.'
                                                : view === 'debts'
                                                  ? 'Track your borrowing. Plan your payoff.'
                                                  : view === 'insights'
                                                    ? 'See what is shaping your spending.'
                                                    : view === 'goals'
                                                      ? 'Good things happen a little at a time.'
                                                      : view === 'balances'
                                                        ? 'A clear picture of who owes whom.'
                                                        : 'A plan for the everyday.'}
                                    </p>
                                </div>
                                <div className='flex max-w-full min-w-0 flex-wrap items-center gap-2'>
                                    {view !== 'goals' &&
                                        view !== 'balances' &&
                                        view !== 'debts' && (
                                            <Select
                                                value={month}
                                                onValueChange={(value) => {
                                                    if (value) {
                                                        setMonth(value);
                                                        setCategory('all');
                                                    }
                                                }}
                                                items={data.months.map((item) => ({
                                                    value: item.value,
                                                    label: formatMonth(
                                                        item.value,
                                                        data.workspace.locale,
                                                    ),
                                                }))}
                                            >
                                                <SelectTrigger
                                                    size='sm'
                                                    aria-label='Select month'
                                                    className='max-w-full'
                                                >
                                                    <CalendarDaysIcon aria-hidden='true' />
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        {data.months.map((item) => (
                                                            <SelectItem
                                                                key={item.value}
                                                                value={item.value}
                                                            >
                                                                {formatMonth(
                                                                    item.value,
                                                                    data.workspace.locale,
                                                                )}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    {isPersonal && view === 'income' && (
                                        <AddIncome
                                            month={month}
                                            months={data.months.map((item) => item.value)}
                                            asOf={data.asOf}
                                            onSave={saveIncome}
                                        />
                                    )}
                                    {isPersonal && view === 'debts' && (
                                        <AddDebt
                                            onSave={saveDebt}
                                            disabled={data.debts.length >= 50}
                                        />
                                    )}
                                    {view !== 'debts' && view !== 'income' && (
                                        <AddExpense
                                            data={data}
                                            month={month}
                                            onSave={saveExpense}
                                        />
                                    )}
                                </div>
                            </div>
                            <output
                                aria-live='polite'
                                className={notice ? 'text-primary text-sm leading-6' : 'sr-only'}
                            >
                                {notice}
                            </output>

                            {isPersonal && view === 'income' && (
                                <IncomeAndTaxes
                                    data={data}
                                    family={spaces.family}
                                    month={month}
                                    onSave={saveIncome}
                                    onNotice={saveTaxNotice}
                                    onPayment={saveTaxPayment}
                                    onContribution={saveContribution}
                                />
                            )}
                            {view === 'overview' && (
                                <>
                                    <dl className='bg-card grid grid-cols-1 gap-x-6 gap-y-3 rounded-xl border p-4 sm:p-5 lg:grid-cols-4'>
                                        <div className='col-span-full flex min-w-0 flex-col gap-1 border-b pb-3 lg:col-span-1 lg:border-0 lg:pb-0'>
                                            <dt className='text-muted-foreground text-sm'>
                                                {isPersonal
                                                    ? 'Private spending'
                                                    : 'Spent this month'}
                                            </dt>
                                            <dd className='font-heading text-[clamp(1.5rem,8vw,2.25rem)] font-semibold tracking-tight tabular-nums lg:text-3xl'>
                                                {money(total)}
                                            </dd>
                                            <dd className='text-muted-foreground text-sm'>
                                                {previousTotal > 0
                                                    ? `${Math.abs(((total - previousTotal) / previousTotal) * 100).toFixed(1)}% ${total <= previousTotal ? 'less' : 'more'} than last month`
                                                    : `${currentExpenses.length} ${isPersonal ? 'personal' : 'shared'} expenses`}
                                            </dd>
                                        </div>
                                        <div className='flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 lg:flex-col lg:items-start lg:gap-2'>
                                            <dt className='text-muted-foreground text-sm'>
                                                {isPersonal
                                                    ? 'Your family share'
                                                    : 'Your share this month'}
                                            </dt>
                                            <dd className='font-heading text-lg font-semibold tracking-tight tabular-nums lg:text-2xl'>
                                                {money(yourShare)}
                                            </dd>
                                            <dd className='text-muted-foreground hidden text-sm lg:block'>
                                                {isPersonal
                                                    ? 'Your part of shared expenses'
                                                    : 'Your part of this month’s expenses'}
                                            </dd>
                                        </div>
                                        <div className='flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 lg:flex-col lg:items-start lg:gap-2'>
                                            <dt className='text-muted-foreground text-sm'>
                                                {isPersonal
                                                    ? 'Total spending'
                                                    : balance >= 0
                                                      ? 'You’re owed · All time'
                                                      : 'You owe · All time'}
                                            </dt>
                                            <dd className='font-heading text-primary text-lg font-semibold tracking-tight tabular-nums lg:text-2xl'>
                                                {money(
                                                    isPersonal ? budgetSpent : Math.abs(balance),
                                                )}
                                            </dd>
                                            <dd className='text-muted-foreground hidden text-sm lg:block'>
                                                {isPersonal
                                                    ? 'Private + your family share'
                                                    : 'Across all months'}
                                            </dd>
                                        </div>
                                        <div className='flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 lg:flex-col lg:items-start lg:gap-2'>
                                            <dt className='text-muted-foreground text-sm'>
                                                Budget left
                                            </dt>
                                            <dd className='font-heading text-lg font-semibold tracking-tight tabular-nums lg:text-2xl'>
                                                {money(remaining)}
                                            </dd>
                                            <dd className='text-muted-foreground hidden text-sm lg:block'>
                                                of {money(budget)} planned
                                            </dd>
                                        </div>
                                    </dl>
                                    <div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_18.5rem]'>
                                        <div className='flex min-w-0 flex-col gap-5'>
                                            <Card size='sm' variant='outline'>
                                                <CardHeader>
                                                    <CardTitle>
                                                        <h2>Spending trend</h2>
                                                    </CardTitle>
                                                    <CardDescription>
                                                        {isPersonal
                                                            ? 'Private expenses through each day.'
                                                            : 'Shared expenses through each day.'}
                                                    </CardDescription>
                                                </CardHeader>
                                                <CardContent>
                                                    <SpendingChart
                                                        key={`${hub}-${month}`}
                                                        expenses={currentExpenses}
                                                        previous={previousExpenses}
                                                        month={month}
                                                        data={data}
                                                    />
                                                    <div className='mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3'>
                                                        <p className='text-muted-foreground text-sm'>
                                                            <span className='text-foreground font-medium tabular-nums'>
                                                                {money(Math.abs(remaining))}
                                                            </span>{' '}
                                                            {remaining < 0 ? 'over' : 'left in'}{' '}
                                                            your {money(budget)} budget
                                                        </p>
                                                        <Button
                                                            size='sm'
                                                            variant='ghost'
                                                            onClick={() => navigate('budget')}
                                                        >
                                                            View budget
                                                        </Button>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            <Expenses
                                                data={data}
                                                expenses={currentExpenses}
                                                expanded={false}
                                                category={category}
                                                onCategoryChange={setCategory}
                                                onViewAll={() => navigate('expenses')}
                                            />
                                        </div>
                                        <div className='flex min-w-0 flex-col gap-5'>
                                            {isPersonal && (
                                                <DebtOverview
                                                    data={data}
                                                    onView={() => navigate('debts')}
                                                />
                                            )}
                                            {isPersonal ? (
                                                <IncomeOverview
                                                    data={data}
                                                    month={month}
                                                    onView={() => navigate('income')}
                                                    onFamily={() =>
                                                        navigateHub('family', 'expenses')
                                                    }
                                                />
                                            ) : (
                                                <Balances
                                                    data={data}
                                                    onViewAll={() => navigate('balances')}
                                                />
                                            )}
                                            {!isPersonal && (
                                                <HouseholdContributions
                                                    data={data}
                                                    month={month}
                                                    onChange={saveContribution}
                                                />
                                            )}
                                            {!isPersonal && data.goals[0] && (
                                                <div className='hidden flex-col gap-3 xl:flex'>
                                                    <div className='flex items-center justify-between gap-3'>
                                                        <h2 className='text-muted-foreground text-sm font-medium'>
                                                            Shared goals
                                                        </h2>
                                                        <Button
                                                            size='sm'
                                                            variant='ghost'
                                                            onClick={() => navigate('goals')}
                                                        >
                                                            View goals
                                                        </Button>
                                                    </div>
                                                    <GoalCard
                                                        goal={data.goals[0]}
                                                        workspace={data.workspace}
                                                        onContribute={contribute}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <Card size='sm' variant='outline'>
                                        <CardHeader>
                                            <CardTitle>
                                                <h2>
                                                    {isPersonal ? 'By category' : 'By category'}
                                                </h2>
                                            </CardTitle>
                                            <CardDescription>
                                                Choose a category to see expenses.
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className='grid gap-2 sm:grid-cols-2 xl:grid-cols-3'>
                                                {breakdown.map(({ name, amount }) => {
                                                    const Icon = categoryIcons[name];

                                                    return (
                                                        <button
                                                            type='button'
                                                            key={name}
                                                            onClick={() => {
                                                                navigate('expenses');
                                                                setCategory(name);
                                                            }}
                                                            className='hover:bg-muted focus-visible:outline-ring flex min-w-0 items-center gap-3 rounded-lg p-2.5 text-left outline-offset-2'
                                                        >
                                                            <Icon
                                                                className='text-muted-foreground size-5 shrink-0'
                                                                aria-hidden='true'
                                                            />
                                                            <span className='flex min-w-0 flex-1 flex-col gap-2'>
                                                                <span className='flex flex-wrap justify-between gap-3 text-sm'>
                                                                    <span>{name}</span>
                                                                    <span className='font-medium tabular-nums'>
                                                                        {money(amount)}
                                                                    </span>
                                                                </span>
                                                                <span className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                                                                    <span
                                                                        className='bg-primary/70 block h-full rounded-full'
                                                                        style={{
                                                                            width: `${(amount / total) * 100}%`,
                                                                        }}
                                                                    />
                                                                </span>
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </>
                            )}
                            {isPersonal && view === 'debts' && (
                                <Debts data={data} onSave={saveDebt} onPlanChange={saveDebtPlan} />
                            )}
                            {view === 'insights' && (
                                <Insights
                                    data={data}
                                    month={month}
                                    previousMonth={previousMonth}
                                    expenses={currentExpenses}
                                    previousExpenses={previousExpenses}
                                    onCategorySelect={(name) => {
                                        navigate('expenses');
                                        setCategory(name);
                                    }}
                                />
                            )}
                            {view === 'expenses' && (
                                <Expenses
                                    data={data}
                                    expenses={currentExpenses}
                                    expanded
                                    category={category}
                                    onCategoryChange={setCategory}
                                    onViewAll={() => navigate('expenses')}
                                />
                            )}
                            {!isPersonal && view === 'balances' && (
                                <div className='max-w-xl'>
                                    <Balances
                                        data={data}
                                        expanded
                                        onViewAll={() => navigate('balances')}
                                    />
                                </div>
                            )}
                            {!isPersonal && view === 'goals' && (
                                <section
                                    aria-labelledby='goals-title'
                                    className='flex flex-col gap-5'
                                >
                                    <div className='flex flex-wrap items-center justify-between gap-3'>
                                        <div className='flex items-center gap-2'>
                                            <TargetIcon
                                                className='text-primary size-5'
                                                aria-hidden='true'
                                            />
                                            <h2
                                                id='goals-title'
                                                className='font-heading text-lg font-semibold'
                                            >
                                                Working toward, together
                                            </h2>
                                        </div>
                                    </div>
                                    <div className='grid gap-6 sm:grid-cols-2'>
                                        {data.goals.map((goal) => (
                                            <GoalCard
                                                key={goal.id}
                                                goal={goal}
                                                workspace={data.workspace}
                                                onContribute={contribute}
                                            />
                                        ))}
                                    </div>
                                    <p className='text-muted-foreground text-sm leading-6'>
                                        Goal amounts are money you’ve marked as saved, separate from
                                        expenses and balances.
                                    </p>
                                </section>
                            )}
                            {!isPersonal && view === 'budget' && (
                                <HouseholdContributions
                                    data={data}
                                    month={month}
                                    onChange={saveContribution}
                                />
                            )}
                            {view === 'budget' && (
                                <Card size='sm' variant='outline' className='max-w-3xl'>
                                    <CardHeader>
                                        <CardTitle>
                                            <h2>
                                                {isPersonal
                                                    ? 'Your monthly plan'
                                                    : 'Our monthly plan'}
                                            </h2>
                                        </CardTitle>
                                        <CardDescription>
                                            {isPersonal
                                                ? 'Your private expenses and your own family shares.'
                                                : 'A shared monthly limit for this sample household.'}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className='flex flex-col gap-7'>
                                        <div className='flex items-center gap-4'>
                                            <span className='bg-primary/10 text-primary flex size-12 items-center justify-center rounded-2xl'>
                                                <PiggyBankIcon
                                                    className='size-6'
                                                    aria-hidden='true'
                                                />
                                            </span>
                                            <div>
                                                <p className='text-muted-foreground text-sm'>
                                                    Monthly budget
                                                </p>
                                                <p className='font-heading text-3xl font-semibold tabular-nums'>
                                                    {money(budget)}
                                                </p>
                                            </div>
                                        </div>
                                        <Progress
                                            value={Math.min(budgetSpent, budget)}
                                            max={budget}
                                        >
                                            <ProgressLabel>
                                                {money(budgetSpent)} spent
                                            </ProgressLabel>
                                            <ProgressValue>
                                                {() =>
                                                    `${money(Math.abs(remaining))} ${remaining < 0 ? 'over budget' : 'left'}`
                                                }
                                            </ProgressValue>
                                        </Progress>
                                        <Separator />
                                        <ul className='flex flex-col gap-5'>
                                            {budgetBreakdown.map(({ name, amount }) => (
                                                <li
                                                    key={name}
                                                    className='flex justify-between gap-4 text-sm'
                                                >
                                                    <span>{name}</span>
                                                    <span className='tabular-nums'>
                                                        {money(amount)}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                        <p className='text-muted-foreground text-sm leading-6'>
                                            This is a spending plan, not your bank balance. Goal
                                            contributions and payments between family members aren’t
                                            counted as spending. Budget editing will be available
                                            when accounts are connected.
                                        </p>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </main>
                </div>
                <MobileNavigation hub={hub} view={view} onNavigate={navigateHub} />
                <Dialog open={help} onOpenChange={setHelp}>
                    <DialogContent
                        finalFocus={() =>
                            helpTrigger.current?.isConnected
                                ? helpTrigger.current
                                : sidebarTrigger.current
                        }
                    >
                        <DialogHeader>
                            <DialogTitle>About this preview</DialogTitle>
                            <DialogDescription>
                                Try Family and Personal spaces with sample data. Explore expenses,
                                splits, goals, and insights. Changes stay in this tab and reset on
                                reload. Accounts and payments aren’t connected.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                size='sm'
                                variant='outline'
                                onClick={() => {
                                    setSpaces(initialData);
                                    setMonth(initialData[hub].asOf.slice(0, 7));
                                    setNotice('Sample data reset.');
                                    setHelp(false);
                                }}
                            >
                                Reset sample data
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}
