'use client';

import { useRef, useState } from 'react';
import { parseISO, formatISO } from 'date-fns';
import { CalendarDaysIcon } from 'lucide-react';

import { Calendar } from '@kivo/ui/primitive/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@kivo/ui/primitive/popover';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
    InputGroupButton,
} from '@kivo/ui/primitive/input-group';

interface Props {
    id: string;
    name: string;
    label: string;
    defaultValue?: string;
    initialMonth?: string;
    min?: string;
    max?: string;
}

function parseDate(value?: string) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
    const date = parseISO(value);
    return Number.isNaN(date.getTime()) ? undefined : date;
}

export function DatePicker({ id, min, max, name, label, initialMonth, defaultValue = '' }: Props) {
    const [value, setValue] = useState(defaultValue);
    const [open, setOpen] = useState(false);
    const popup = useRef<HTMLDivElement>(null);
    const selected = parseDate(value);
    const firstDay = parseDate(min);
    const lastDay = parseDate(max);
    const isUnavailable = (day: Date) =>
        (firstDay !== undefined && day < firstDay) || (lastDay !== undefined && day > lastDay);
    const changeDate = (event: React.ChangeEvent<HTMLInputElement>) => setValue(event.target.value);
    const getInitialFocus = () =>
        popup.current?.querySelector<HTMLButtonElement>('button[data-day][tabindex="0"]') ?? true;
    const selectDay = (day: Date) => {
        setValue(formatISO(day, { representation: 'date' }));
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <InputGroup>
                <InputGroupInput
                    id={id}
                    name={name}
                    value={value}
                    placeholder='YYYY-MM-DD'
                    pattern='[0-9]{4}-[0-9]{2}-[0-9]{2}'
                    spellCheck={false}
                    onChange={changeDate}
                    required
                />
                <InputGroupAddon align='inline-end'>
                    <PopoverTrigger
                        aria-label={`Choose ${label}`}
                        render={<InputGroupButton size='icon-sm' />}
                    >
                        <CalendarDaysIcon aria-hidden='true' />
                    </PopoverTrigger>
                </InputGroupAddon>
            </InputGroup>
            <PopoverContent
                ref={popup}
                align='end'
                aria-label={`Choose ${label}`}
                className='w-fit max-w-[min(var(--available-width),calc(100vw-1rem))] p-0'
                initialFocus={getInitialFocus}
            >
                <Calendar
                    mode='single'
                    required
                    selected={selected}
                    onSelect={selectDay}
                    startMonth={firstDay}
                    endMonth={lastDay}
                    disabled={isUnavailable}
                    defaultMonth={selected ?? parseDate(initialMonth)}
                    showOutsideDays={false}
                    className='max-w-full [--cell-size:min(2.25rem,calc((100vw-3rem)/7))] [&_.rdp-caption_label]:truncate'
                />
            </PopoverContent>
        </Popover>
    );
}
