import { z } from 'zod';
export const loginSchema = z.object({
  userCode: z.string().regex(/^\d{1,12}$/, 'Enter a valid user code.'),
  password: z.string().min(6, 'Enter at least 6 characters.').max(128),
});
// Internal Auth identifiers, not contact or recovery addresses.
export function staffEmail(code: string) {
  return `user-${z
    .string()
    .regex(/^\d{1,12}$/)
    .parse(code)}@staff.golura.invalid`;
}
