'use client';
import { useActionState } from 'react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { login } from '../actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: '' });
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="userCode" className="mb-2 block text-sm font-medium">
          User code
        </label>
        <Input
          id="userCode"
          name="userCode"
          inputMode="numeric"
          autoComplete="username"
          placeholder="Your staff code"
          required
          pattern="[0-9]{1,12}"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium">
          Password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          minLength={6}
          maxLength={128}
          required
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <Button className="w-full" disabled={pending}>
        {pending ? (
          <LoaderCircle className="animate-spin" size={17} />
        ) : (
          <>
            Sign in to Studio <ArrowRight size={17} />
          </>
        )}
      </Button>
    </form>
  );
}
