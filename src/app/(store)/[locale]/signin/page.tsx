import Link from 'next/link';
import { StoreShell } from '@/components/layouts/store-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/server';
import { SignInForm } from '@/features/shopping/components/signin-form';
import { customerSignOut } from '@/features/shopping/signin-actions';
export const metadata = { title: 'Sign in | Nuvéra', robots: { index: false } };
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  return (
    <StoreShell locale={locale} path="/signin">
      <main className="mx-auto max-w-lg px-5 py-14 sm:py-20">
        <section className="rounded-3xl border border-primary/15 bg-white/60 p-6 sm:p-10">
          <p className="mb-3 text-xs font-semibold tracking-widest text-primary">
            NUVÉRA
          </p>
          <h1 className="text-3xl font-semibold">
            {user
              ? ar
                ? 'أهلًا بعودتك'
                : 'Welcome back'
              : ar
                ? 'تسجيل الدخول'
                : 'Welcome to your daily ritual'}
          </h1>
          {user ? (
            <>
              <p className="mt-5 break-all text-sm" dir="ltr">
                {user.email}
              </p>
              <Button asChild className="mt-6 w-full">
                <Link href={`/${locale}/cart`}>
                  {ar ? 'عرض السلة' : 'View your bag'}
                </Link>
              </Button>
              <form action={customerSignOut} className="mt-4">
                <Input type="hidden" name="locale" value={locale} />
                <Button type="submit" variant="outline" className="w-full">
                  {ar ? 'تسجيل الخروج' : 'Sign out'}
                </Button>
              </form>
            </>
          ) : (
            <>
              <p className="mt-4 text-sm leading-6 text-foreground/75">
                {ar
                  ? 'ادخلي بحسابك الحالي. يمكنك التسوق وحفظ المفضلة بدون تسجيل الدخول.'
                  : 'Sign in with your existing account. You can browse and save your favourites as a guest.'}
              </p>
              <SignInForm locale={locale} />
            </>
          )}
        </section>
      </main>
    </StoreShell>
  );
}
