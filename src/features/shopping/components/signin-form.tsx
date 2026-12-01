'use client';
import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { customerSignIn } from '../signin-actions';

export function SignInForm({ locale }: { locale: string }) {
  const ar = locale === 'ar';
  const [state, action, pending] = useActionState(customerSignIn, {
    error: '',
  });
  return (
    <form action={action} className="mt-8 space-y-5">
      <Input type="hidden" name="locale" value={locale} />
      <label className="block space-y-2 text-sm">
        <span>{ar ? 'البريد الإلكتروني' : 'Email address'}</span>
        <Input
          name="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          required
          maxLength={254}
        />
      </label>
      <label className="block space-y-2 text-sm">
        <span>{ar ? 'كلمة المرور' : 'Password'}</span>
        <Input
          name="password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          required
          minLength={6}
          maxLength={256}
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-800">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="min-h-12 w-full">
        {pending
          ? ar
            ? 'جاري تسجيل الدخول…'
            : 'Signing in…'
          : ar
            ? 'تسجيل الدخول'
            : 'Sign in'}
      </Button>
    </form>
  );
}
