import { it, expect, describe } from 'vitest';

import { signinSchema } from '@/parts/auth/signin/helpers/signin-schema';

const invalidInputs = [
    { email: '', password: 'secret', message: 'Enter your email address.' },
    { email: '   ', password: 'secret', message: 'Enter your email address.' },
    { email: 'invalid', password: 'secret', message: 'Enter a valid email address.' },
    { password: '', email: 'ana@example.com', message: 'Enter your password.' },
];

describe('login schema', () => {
    it('trims email and preserves the password exactly', () => {
        expect(signinSchema.parse({ password: ' a ', email: '  ana@example.com  ' })).toEqual({
            password: ' a ',
            email: 'ana@example.com',
        });

        expect(signinSchema.safeParse({ password: ' ', email: 'ana@example.com' }).success).toBe(
            true,
        );
    });

    it.for(invalidInputs)(
        'rejects invalid login input: $message',
        ({ email, message, password }) => {
            const result = signinSchema.safeParse({ email, password });

            expect(result.success).toBe(false);
            expect(result.error?.issues[0]?.message).toBe(message);
        },
    );
});
