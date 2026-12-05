import { page } from 'vitest/browser';
import { onTestFinished } from 'vitest';
import { render } from 'vitest-browser-react';
import { renderToString } from 'react-dom/server';

import { SigninForm } from '@/parts/auth/signin';

export function renderForm() {
    return render(<SigninForm />);
}

export function renderStaticForm() {
    const container = document.body.appendChild(document.createElement('div'));

    onTestFinished(() => container.remove());

    container.innerHTML = renderToString(<SigninForm />);

    return page.elementLocator(container);
}
