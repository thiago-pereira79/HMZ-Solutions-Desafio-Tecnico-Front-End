import { z } from 'zod';
export const userIdSchema = z
  .union([
    z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    z
      .string()
      .regex(/^\d+$/)
      .refine((id) => /[1-9]/.test(id)),
  ])
  .transform((id) => BigInt(id).toString());
export const userFieldsSchema = z.object({
  first_name: z.string().trim().min(1, 'Informe o nome.').max(80, 'Use até 80 caracteres.'),
  last_name: z.string().trim().min(1, 'Informe o sobrenome.').max(80, 'Use até 80 caracteres.'),
  email: z.string().trim().min(1, 'Informe o e-mail.').email('Informe um e-mail válido.').max(254),
});
export const userSchema = userFieldsSchema.extend({
  id: userIdSchema,
  avatar: z.string().default(''),
});
export const listSchema = z.object({
  data: z.array(userSchema),
  total_pages: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
});
export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Informe o e-mail.').email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe a senha.'),
});
export type UserFields = z.infer<typeof userFieldsSchema>;
export type LoginFields = z.infer<typeof loginSchema>;
