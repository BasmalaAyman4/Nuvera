import { getTranslations, setRequestLocale } from 'next-intl/server';
import { StoreShell } from '@/components/layouts/store-shell';
import { Sprout } from 'lucide-react';
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'store' });
  return (
    <StoreShell locale={locale} path="/products">
      <main className="mx-auto max-w-6xl px-6 py-14">
        <p className="text-xs uppercase tracking-[.2em] text-primary">
          {t('tagline')}
        </p>
        <h1 className="serif mt-4 text-5xl">{t('collection')}</h1>
        <section className="my-12 rounded-[2rem] border border-primary/15 bg-white/50 px-6 py-20 text-center">
          <Sprout
            className="mx-auto mb-6 text-primary"
            size={40}
            strokeWidth={1}
          />
          <h2 className="serif text-3xl">{t('empty')}</h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground">
            {t('emptyDescription')}
          </p>
        </section>
      </main>
    </StoreShell>
  );
}
