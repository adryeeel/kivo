import type { Metadata } from 'next';

import { AuthPage } from '@/parts/login';

export const metadata: Metadata = { title: 'Create an account · Kivo' };

export default function Page() {
    return <AuthPage mode="signup" />;
}
