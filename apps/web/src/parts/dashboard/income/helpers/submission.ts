import { parseAmount } from '@dashboard/utils/money';

import {
    type Income,
    validBusinessDate,
    parseNonnegativeAmount,
    incomeAfterWithholding,
} from './income';

export function readIncomeSubmission(
    fields: FormData,
    kind: Income['kind'],
    asOf: string,
    months: string[],
) {
    const enteredDescription = fields.get('description');
    const description = typeof enteredDescription === 'string' ? enteredDescription.trim() : '';
    const date = fields.get('date');
    const grossMinor = parseAmount(fields.get('gross'));
    const ssWithheldMinor = kind === 'salary' ? parseNonnegativeAmount(fields.get('ss')) : 0;
    const irsWithheldMinor = parseNonnegativeAmount(fields.get('irs'));
    if (
        !description ||
        description.length > 80 ||
        !validBusinessDate(date) ||
        date > asOf ||
        !months.some((value) => date.startsWith(`${value}-`)) ||
        grossMinor === null ||
        ssWithheldMinor === null ||
        irsWithheldMinor === null
    ) {
        return {
            error: 'Check the amounts and date. Use a decimal point and an available sample month.',
        };
    }

    const income = { kind, date, grossMinor, description, ssWithheldMinor, irsWithheldMinor };
    try {
        incomeAfterWithholding(income);
    } catch {
        return { error: 'Recorded SS and IRS cannot exceed gross income.' };
    }

    return { income };
}
