export function formatMonth(month: string, locale: string, monthStyle: 'short' | 'long' = 'long') {
    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        timeZone: 'UTC',
        month: monthStyle,
    }).format(new Date(`${month}-01T12:00:00Z`));
}

export function daysInMonth(month: string) {
    const date = new Date(`${month}-01T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + 1, 0);
    return date.getUTCDate();
}

export function shiftMonth(month: string, offset: number) {
    const date = new Date(`${month}-01T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + offset);
    return date.toISOString().slice(0, 7);
}
