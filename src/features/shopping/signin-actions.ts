'use server';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function customerSignIn(
  _previous: { error: string },
  form: FormData,
) {
  const input = z
    .object({
      locale: z.enum(['ar', 'en']),
      email: z.email().max(254),
      password: z.string().min(6).max(256),
    })
    .safeParse({
      locale: form.get('locale'),
      email: form.get('email'),
      password: form.get('password'),
    });
  const ar = form.get('locale') === 'ar';
  const message = ar
    ? 'تعذر تسجيل الدخول. راجعي البريد وكلمة المرور وحاولي مرة أخرى.'
    : 'Unable to sign in. Check your email and password and try again.';
  if (!input.success) return { error: message };
  try {
    const client = await createClient();
    const { error } = await client.auth.signInWithPassword({
      email: input.data.email,
      password: input.data.password,
    });
    if (error) return { error: message };
  } catch {
    return { error: message };
  }
  redirect(`/${input.data.locale}/signin`);
}

export async function customerSignOut(form: FormData) {
  const locale = form.get('locale') === 'ar' ? 'ar' : 'en';
  const client = await createClient();
  await client.auth.signOut({ scope: 'local' });
  redirect(`/${locale}/signin`);
}
