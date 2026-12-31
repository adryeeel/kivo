import type { Hub } from '@dashboard/model';
import { usePreviewSpace } from '@dashboard/preview';
import { formatMoney } from '@dashboard/utils/money';
import { Receipt, useExpenseActions } from '@dashboard/expenses';
import { categoryIcons, navigationByHub } from '@dashboard/routes';
import { useRef, useState, useEffect, type KeyboardEvent } from 'react';
import { DashboardLink, useDashboardNavigation } from '@dashboard/navigation';

import { Button } from '@kivo/ui/primitive/button';
import { SearchIcon, ArrowRightIcon, ChevronRightIcon } from '@kivo/ui/icons/symbols';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@kivo/ui/primitive/input-group';
import {
    Dialog,
    DialogTitle,
    DialogTrigger,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

interface Props {
    hub: Hub;
}

export function SpaceSearch({ hub }: Props) {
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const input = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const shortcut = (event: globalThis.KeyboardEvent) => {
            if (
                event.key.toLowerCase() !== 'k' ||
                !(event.metaKey || event.ctrlKey) ||
                event.altKey ||
                event.shiftKey ||
                event.defaultPrevented
            )
                return;
            if (document.querySelector('[role="dialog"], [role="menu"], [role="listbox"]')) return;
            event.preventDefault();
            trigger.current?.click();
        };
        window.addEventListener('keydown', shortcut);
        return () => window.removeEventListener('keydown', shortcut);
    }, []);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                ref={trigger}
                aria-label='Search this space'
                aria-keyshortcuts='Control+k Meta+k'
                render={
                    <Button
                        variant='ghost'
                        className='text-muted-foreground sm:border-border size-9 px-0 sm:w-auto sm:gap-2 sm:px-3 pointer-coarse:size-11 pointer-coarse:sm:w-auto'
                    />
                }
            >
                <SearchIcon aria-hidden='true' />
                <span className='hidden sm:inline'>Search</span>
                <kbd className='text-muted-foreground bg-muted hidden rounded px-1.5 font-sans text-xs sm:inline pointer-coarse:hidden'>
                    ⌘ / Ctrl K
                </kbd>
            </DialogTrigger>
            <DialogContent initialFocus={input} className='gap-3 wrap-anywhere sm:max-w-lg'>
                <SearchResults hub={hub} input={input} onNavigate={() => setOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}

const row =
    'flex items-center text-left gap-3 min-h-11 w-full rounded-lg px-3 py-2 hover:bg-muted focus-visible:bg-primary/10 focus-visible:outline-ring focus-visible:outline-2';

function SearchResults({
    hub,
    input,
    onNavigate,
}: Props & { input: React.RefObject<HTMLInputElement | null>; onNavigate: () => void }) {
    const { data } = usePreviewSpace(hub);
    const { splitExpense } = useExpenseActions(hub);
    const { href } = useDashboardNavigation();
    const results = useRef<HTMLElement>(null);
    const [query, setQuery] = useState('');
    const [selection, select] = useState<string>();
    const back = useRef<HTMLButtonElement>(null);

    const changeReceipt = (button: HTMLButtonElement, id?: string) => {
        // Keep focus inside the dialog while replacing its currently focused control.
        button.closest<HTMLElement>('[role="dialog"]')?.focus();
        select(id);
    };
    useEffect(() => {
        if (selection) back.current?.focus();
        else input.current?.focus();
    }, [selection, input]);

    const selected = data.expenses.find((item) => item.id === selection);
    const space = hub === 'family' ? 'Family' : 'Personal';
    const date = new Intl.DateTimeFormat(data.workspace.locale, {
        timeZone: 'UTC',
        dateStyle: 'medium',
    });
    const term = query.trim().toLowerCase();
    const pages = navigationByHub[hub].filter((item) => item.label.toLowerCase().includes(term));
    const matches = data.expenses
        .map((expense) => {
            const paidBy = data.members.find((m) => m.id === expense.payerId)?.name;
            const day = date.format(new Date(expense.date + 'T12:00:00Z'));
            return { day, paidBy, expense };
        })
        .filter(({ day, paidBy, expense }) =>
            [expense.description, expense.category, paidBy, day].some((field) =>
                field?.toLowerCase().includes(term),
            ),
        )
        .sort((a, b) => b.expense.date.localeCompare(a.expense.date));
    const receipts = term ? matches : matches.slice(0, 3);
    const move = (event: KeyboardEvent<HTMLElement>) => {
        if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key) || event.nativeEvent.isComposing)
            return;
        if (!results.current) return;
        const items = Array.from(results.current.querySelectorAll<HTMLElement>('input,button,a'));
        if (event.key === 'Enter') {
            if (event.target === input.current) {
                // Suppress native Enter activation after focus moves to the receipt's Back button.
                event.preventDefault();
                items[1]?.click();
            }
            return;
        }
        event.preventDefault();
        const index = items.indexOf(event.target as HTMLElement);
        items[
            (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
        ]?.focus();
    };

    if (selected)
        return (
            <>
                <DialogTitle>{selected.description}</DialogTitle>
                <DialogDescription>{space} expense details</DialogDescription>
                <Receipt
                    data={data}
                    expense={selected}
                    onSplitExpense={hub === 'family' ? splitExpense : undefined}
                />
                <Button
                    ref={back}
                    variant='outline'
                    onClick={(event) => changeReceipt(event.currentTarget)}
                >
                    Back to results
                </Button>
            </>
        );

    return (
        <>
            <DialogTitle>Search {space}</DialogTitle>
            <DialogDescription>
                Find a page or receipt across all months in this space.
            </DialogDescription>
            <search ref={results} className='min-w-0'>
                <InputGroup className='min-h-11'>
                    <InputGroupAddon>
                        <SearchIcon aria-hidden='true' />
                    </InputGroupAddon>
                    <InputGroupInput
                        type='search'
                        onKeyDown={move}
                        ref={input}
                        aria-label='Search pages and receipts'
                        placeholder='Page, expense, category or payer'
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                </InputGroup>
                <div className='mt-3 max-h-[50dvh] overflow-y-auto p-1'>
                    {pages.length > 0 && (
                        <h3 className='text-muted-foreground px-3 py-1 text-xs font-medium'>
                            Pages
                        </h3>
                    )}
                    {pages.map(({ id, label, icon: Icon }) => (
                        <DashboardLink
                            key={id}
                            className={row}
                            onKeyDown={move}
                            href={href(id)}
                            onNavigate={onNavigate}
                        >
                            <Icon
                                className='text-muted-foreground size-4 shrink-0'
                                aria-hidden='true'
                            />
                            {label}
                            <ArrowRightIcon
                                className='text-muted-foreground ml-auto size-4'
                                aria-hidden='true'
                            />
                        </DashboardLink>
                    ))}
                    <output className='text-muted-foreground block px-3 py-2 text-xs font-medium'>
                        {receipts.length
                            ? term
                                ? `Receipts (${receipts.length})`
                                : 'Recent receipts'
                            : pages.length
                              ? ''
                              : 'No matches. Try an expense name or a different category.'}
                    </output>
                    {receipts.map(({ day, paidBy, expense }) => {
                        const Icon = categoryIcons[expense.category];
                        return (
                            <button
                                type='button'
                                key={expense.id}
                                className={row}
                                onKeyDown={move}
                                onClick={(event) => changeReceipt(event.currentTarget, expense.id)}
                            >
                                <Icon className='text-primary size-4 shrink-0' aria-hidden='true' />
                                <span className='flex-1'>
                                    {expense.description}
                                    <span className='text-muted-foreground block text-xs'>
                                        {day} · {paidBy}
                                    </span>
                                </span>
                                <span className='font-semibold tabular-nums'>
                                    {formatMoney(expense.amountMinor, data.workspace)}
                                </span>
                                <ChevronRightIcon
                                    className='text-muted-foreground size-4 shrink-0'
                                    aria-hidden='true'
                                />
                            </button>
                        );
                    })}
                </div>
            </search>
        </>
    );
}
