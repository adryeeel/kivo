import { z } from 'zod';

import { emailSchema } from '../../helpers/email-schema';

export const signinSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, 'Enter your password.'),
});
