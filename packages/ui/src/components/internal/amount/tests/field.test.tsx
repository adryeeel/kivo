import { it, expect } from 'vitest';
import { render } from 'vitest-browser-react';

import { AmountField } from '../index';

it('labels decimal input with its currency and preserves validation feedback', async () => {
    const screen = await render(
        <AmountField
            id='payment'
            label='Payment'
            currency='EUR'
            aria-invalid
            aria-describedby='payment-error'
        >
            <p id='payment-error'>Enter a positive amount.</p>
        </AmountField>,
    );

    const field = screen.getByRole('textbox', { name: 'Payment (EUR)' });
    await expect.element(field).toHaveAttribute('inputmode', 'decimal');
    await expect.element(field).toHaveAttribute('aria-invalid', 'true');
    await expect.element(field).toHaveAccessibleDescription('Enter a positive amount.');
});
