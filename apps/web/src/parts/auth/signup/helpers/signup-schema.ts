import { z } from 'zod';

import { emailSchema } from '../../helpers/email-schema';

export const minimumPasswordLength = 15;
export const maximumPasswordLength = 128;

export const signupSchema = z.object({
    email: emailSchema,
    password: z
        .string()
        .min(1, 'Enter a password.')
        .pipe(
            z
                .string()
                .min(minimumPasswordLength, `Use at least ${minimumPasswordLength} characters.`)
                .max(maximumPasswordLength, `Use ${maximumPasswordLength} characters or fewer.`)
                .refine(
                    (value) => value.trim().length > 0,
                    'Use a password with more than spaces.',
                ),
        ),
});
