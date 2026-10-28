'use server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { loginSchema, staffEmail } from './identity';
export async function login(_previous: { error: string }, form: FormData) {
  const parsed = loginSchema.safeParse({
    userCode: form.get('userCode'),
    password: form.get('password'),
  });
  if (!parsed.success)
    return {
      error: 'Enter your user code and password (at least 6 characters).',
    };
  const client = await createClient();
  const { error } = await client.auth.signInWithPassword({
    email: staffEmail(parsed.data.userCode),
    password: parsed.data.password,
  });
  if (error)
    return {
      error:
        'Unable to sign in. Check your details or contact the store administrator.',
    };
  const { data: staff } = await client
    .from('staff_accounts')
    .select('is_active')
    .maybeSingle();
  if (!staff?.is_active) {
    await client.auth.signOut();
    return { error: 'This account does not have staff access.' };
  }
  redirect('/admin');
}
export async function logout() {
  const client = await createClient();
  await client.auth.signOut();
  redirect('/admin/login');
}
