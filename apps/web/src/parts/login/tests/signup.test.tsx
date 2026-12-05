import { it, vi, expect } from 'vitest';
import { render } from 'vitest-browser-react';

import { push } from '@/tests/mocks/navigation';
import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { AuthPage } from '@/parts/login';

it('requires a valid invite before showing the account form', async () => {
    const screen = await render(<AuthPage mode="signup" />);
    const code = screen.getByLabelText('Invite code');
    const verify = screen.getByRole('button', { name: 'Verify code' });

    await expect.element(screen.getByLabelText('Email address')).not.toBeInTheDocument();
    await expect.element(screen.getByLabelText('Name', { exact: true })).not.toBeInTheDocument();
    await expect.element(code).toHaveAttribute('autocomplete', 'one-time-code');

    await verify.click();

    await expect.element(code).toHaveFocus();
    await expect.element(screen.getByText('Enter all six digits.')).toBeVisible();

    await code.fill('111111');
    await verify.click();

    await expect
        .element(screen.getByText('That invite code isn’t valid. Check it and try again.'))
        .toBeVisible();
    await expect.element(screen.getByLabelText('Email address')).not.toBeInTheDocument();

    await code.fill('246-810');
    await expect.element(code).toHaveValue('246810');
    await verify.click();

    await expect
        .element(screen.getByRole('heading', { name: 'Create your account' }))
        .toHaveFocus();
    await expect.element(screen.getByLabelText('Email address')).toBeVisible();

    await screen.getByRole('button', { name: 'Use a different code' }).click();
    await expect.element(screen.getByLabelText('Invite code')).toHaveValue('');
    await expect.element(screen.getByLabelText('Email address')).not.toBeInTheDocument();
});

it('validates credentials before showing profile onboarding', async () => {
    const screen = await render(<AuthPage mode="signup" />);
    await screen.getByLabelText('Invite code').fill('246810');
    await screen.getByRole('button', { name: 'Verify code' }).click();

    const email = screen.getByLabelText('Email address');
    const password = screen.getByLabelText('Password', { exact: true });
    const signupButton = screen.getByRole('button', { name: 'Sign up' });

    await expect.element(screen.getByLabelText('Name', { exact: true })).not.toBeInTheDocument();
    await signupButton.click();

    await expect.element(email).toHaveFocus();
    await expect.element(screen.getByText('Enter your email address.')).toBeVisible();
    await expect.element(screen.getByText('Enter a password.')).toBeVisible();

    await email.fill('ana@');
    await password.fill('short');
    await signupButton.click();

    await expect.element(email).toHaveFocus();
    await expect.element(screen.getByText('Enter a valid email address.')).toBeVisible();
    await expect.element(screen.getByText('Use at least 15 characters.')).toBeVisible();

    await email.fill('ana@example.com');
    await password.fill('a'.repeat(129));
    await signupButton.click();
    await expect.element(screen.getByText('Use 128 characters or fewer.')).toBeVisible();

    await password.fill('summer travel plans');
    await screen.getByRole('button', { name: 'Show password' }).click();
    await expect.element(password).toHaveAttribute('type', 'text');
    await screen.getByRole('button', { name: 'Hide password' }).click();

    const fetch = vi.spyOn(window, 'fetch');
    const form = screen.getByRole('form', { name: 'Create an account' });

    expect([...new FormData(form.element() as HTMLFormElement)]).toEqual([]);

    await signupButton.click();

    await expect
        .element(screen.getByRole('heading', { name: 'What should we call you?' }))
        .toHaveFocus();
    await expect.element(password).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();

    const name = screen.getByLabelText('Name', { exact: true });
    const finish = screen.getByRole('button', { name: 'Finish setup' });

    await name.fill('   ');
    await finish.click();

    await expect.element(name).toHaveFocus();
    await expect.element(screen.getByText('Enter your name.')).toBeVisible();

    await name.fill('a'.repeat(101));
    await finish.click();
    await expect.element(screen.getByText('Use 100 characters or fewer.')).toBeVisible();

    await name.fill('Ana Silva');
    await finish.click();

    await expect.poll(() => push.mock.calls).toEqual([['/dashboard']]);
    await expect.element(name).toHaveValue('');
});

it('fits a narrow screen at enlarged text and shows the preview notice above the form', async () => {
    await setViewport(320, 844);
    enlargeText();

    const screen = await render(<AuthPage mode="signup" />);

    expect(document.documentElement.scrollWidth).toBe(320);
    await expect
        .element(screen.getByRole('complementary', { name: 'Preview notice' }))
        .toBeVisible();
    await expect
        .element(screen.getByRole('link', { name: 'Sign in' }))
        .toHaveAttribute('href', '/login');
    await expect
        .element(screen.getByRole('link', { name: 'Explore the demo' }))
        .toHaveAttribute('href', '/dashboard');
});
