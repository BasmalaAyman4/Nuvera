'use client';
import { useActionState } from 'react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { login } from '../actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/forms/form-field';
export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: '' });
  return (
    <form action={action} className="space-y-5">
      <FormField label="User code" required>
        {(props) => (
          <Input
            {...props}
            name="userCode"
            inputMode="numeric"
            autoComplete="username"
            placeholder="Your staff code"
            required
            pattern="[0-9]{1,12}"
          />
        )}
      </FormField>
      <FormField label="Password" required>
        {(props) => (
          <Input
            {...props}
            name="password"
            type="password"
            autoComplete="current-password"
            minLength={6}
            maxLength={128}
            required
          />
        )}
      </FormField>
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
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
