import type { Metadata } from 'next';

import { AuthPage } from '@/parts/auth';

export const metadata: Metadata = { title: 'Sign in · Kivo' };

export default function Page() {
    return <AuthPage />;
}
