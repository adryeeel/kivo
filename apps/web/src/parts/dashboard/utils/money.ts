interface MoneyFormat {
    locale: string;
    currency: string;
}

export function formatMoney(amountMinor: number, workspace: MoneyFormat) {
    return new Intl.NumberFormat(workspace.locale, {
        style: 'currency',
        maximumFractionDigits: 2,
        currency: workspace.currency,
        minimumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
    }).format(amountMinor / 100);
}

export function parseAmount(value: unknown) {
    if (typeof value !== 'string' || !/^\d{1,8}(\.\d{1,2})?$/.test(value)) return null;

    const [whole, fraction = ''] = value.split('.');
    const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));

    return amount > 0 && amount <= 1_000_000_000 ? amount : null;
}
