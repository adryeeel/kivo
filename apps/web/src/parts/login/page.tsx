import Link from 'next/link';

import { SiteShell } from '@/components/site-shell';

import { LoginForm } from '@/parts/login/form';

// Uses shadcn/ui form primitives; see THIRD_PARTY_NOTICES.md.
export function LoginPage() {
    return (
        <SiteShell>
            <main className='flex min-w-0 flex-col items-center gap-6 px-6 py-12 sm:py-16'>
                <LoginForm />
                <Link
                    href='/dashboard'
                    className='text-primary focus-visible:outline-ring text-sm font-medium underline underline-offset-4 outline-offset-4'
                >
                    Explore the demo
                </Link>
            </main>
        </SiteShell>
    );
}
