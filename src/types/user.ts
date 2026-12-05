import type { z } from 'zod';
import type { userSchema } from '../schemas/user';
export type User = z.infer<typeof userSchema>;
