import type { Income, TaxNotice } from '@dashboard/income/helpers/income';

export const mockIncome: Income[] = [
    {
        kind: 'salary',
        id: 'salary-nov',
        date: '2026-11-25',
        grossMinor: 260000,
        ssWithheldMinor: 28600,
        irsWithheldMinor: 21500,
        description: 'November salary',
    },
    {
        grossMinor: 95000,
        date: '2026-11-12',
        ssWithheldMinor: 0,
        id: 'freelance-nov',
        kind: 'self-employed',
        irsWithheldMinor: 21850,
        description: 'Website project',
    },
    {
        kind: 'salary',
        id: 'salary-oct',
        date: '2026-10-25',
        grossMinor: 260000,
        ssWithheldMinor: 28600,
        irsWithheldMinor: 24000,
        description: 'October salary',
    },
    {
        date: '2026-09-20',
        grossMinor: 210000,
        ssWithheldMinor: 0,
        id: 'freelance-sep',
        kind: 'self-employed',
        irsWithheldMinor: 48300,
        description: 'September services',
    },
];

export const mockTaxNotices: TaxNotice[] = [
    {
        kind: 'ss',
        id: 'ss-oct',
        amountMinor: 31458,
        dueDate: '2026-11-20',
        incomeId: 'freelance-sep',
        description: 'SS contribution notice',
        payments: [{ id: 'ss-part', date: '2026-11-18', amountMinor: 10000 }],
    },
    {
        kind: 'irs',
        payments: [],
        incomeId: null,
        id: 'irs-notice',
        amountMinor: 18000,
        dueDate: '2026-11-30',
        description: 'IRS assessment notice',
    },
];
