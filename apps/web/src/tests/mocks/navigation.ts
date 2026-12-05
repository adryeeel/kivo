import { vi } from 'vitest';

export const push = vi.fn<(path: string) => void>();

export function useRouter() {
    return { push };
}
