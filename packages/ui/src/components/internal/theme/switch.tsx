'use client';

import { useSyncExternalStore } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import { useTheme } from '@kivo/ui/providers/theme';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { SunIcon, MoonIcon, MonitorIcon, ChevronDownIcon } from '@kivo/ui/icons/symbols';
import {
    DropdownMenu,
    DropdownMenuGroup,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuRadioItem,
    DropdownMenuRadioGroup,
} from '@kivo/ui/primitive/dropdown-menu';

const options = [
    { Icon: SunIcon, value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark', Icon: MoonIcon },
    { value: 'system', label: 'System', Icon: MonitorIcon },
] as const;

function subscribe() {
    return () => {};
}

interface Props {
    compact?: boolean;
    selectId?: string;
}

export function ThemeSwitch({ selectId, compact = false }: Props) {
    const mounted = useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );
    const { theme, setTheme } = useTheme();
    const current = options.find(({ value }) => mounted && value === theme) ?? options[2];
    const Icon = current.Icon;

    if (selectId) {
        return (
            <SelectMenu
                value={current.value}
                disabled={!mounted}
                onValueChange={(value) => {
                    if (value) setTheme(value);
                }}
                items={options.map(({ value, label }) => ({ value, label }))}
                trigger={{ id: selectId, className: 'w-36' }}
            />
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant={compact ? 'ghost' : 'outline'}
                        size={compact ? 'icon-sm' : 'default'}
                    />
                }
                className='max-w-full gap-2'
                aria-label={`Appearance: ${current.label}`}
                disabled={!mounted}
            >
                <Icon aria-hidden='true' data-icon='inline-start' />
                {!compact && (
                    <>
                        <span className='truncate'>{current.label}</span>
                        <ChevronDownIcon aria-hidden='true' data-icon='inline-end' />
                    </>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' sideOffset={8}>
                <DropdownMenuGroup>
                    <DropdownMenuRadioGroup
                        aria-label='Appearance'
                        value={current.value}
                        onValueChange={setTheme}
                    >
                        {options.map(({ Icon, value, label }) => (
                            <DropdownMenuRadioItem key={value} value={value} closeOnClick>
                                <Icon aria-hidden='true' />
                                {label}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
