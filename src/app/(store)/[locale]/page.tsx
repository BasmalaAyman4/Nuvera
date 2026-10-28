import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowUpRight, Leaf, Sparkles, Droplets } from 'lucide-react';
import { StoreShell } from '@/components/layouts/store-shell';
import { Button } from '@/components/ui/button';
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'store' });
  return (
    <StoreShell locale={locale}>
      <main>
        <section className="relative mx-auto grid max-w-7xl items-center gap-10 overflow-hidden px-6 py-16 lg:grid-cols-[1.15fr_1fr] lg:px-12 lg:py-24">
          <div className="relative z-10">
            <p className="text-[11px] font-semibold tracking-[.2em] text-primary">
              {t('eyebrow')}
            </p>
            <h1 className="serif mt-6 max-w-xl text-5xl leading-[1.12] tracking-tight sm:text-7xl">
              {t('title')}
            </h1>
            <p className="mt-7 max-w-md text-base leading-8 text-muted-foreground">
              {t('description')}
            </p>
            <Button asChild className="mt-8 rounded-full px-7">
              <Link href={`/${locale}/products`}>
                {t('shop')}
                <ArrowUpRight size={17} />
              </Link>
            </Button>
          </div>
          <div
            aria-hidden="true"
            className="relative mx-auto flex aspect-[4/4.2] w-full max-w-md items-center justify-center overflow-hidden rounded-t-[48%] rounded-b-[20%] bg-[#e5e7d9]"
          >
            <div className="absolute -left-10 bottom-0 h-60 w-60 rounded-full bg-peach/65 blur-2xl" />
            <div className="absolute right-5 top-4 h-48 w-48 rounded-full bg-cream/80 blur-2xl" />
            <svg
              viewBox="0 0 300 360"
              className="relative h-[85%] w-[85%] text-primary/65"
              fill="none"
            >
              <path
                d="M150 330C125 250 180 175 139 54M151 285C100 281 51 238 58 199C102 197 143 230 151 285ZM146 244C201 224 245 190 240 145C197 155 152 198 146 244ZM151 185C110 172 69 124 82 88C120 106 145 139 151 185ZM146 131C188 111 213 77 199 39C170 60 151 92 146 131Z"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <circle
                cx="150"
                cy="185"
                r="117"
                stroke="currentColor"
                strokeOpacity=".15"
              />
              <path
                d="M39 304C110 315 199 312 261 301"
                stroke="currentColor"
                strokeOpacity=".2"
              />
            </svg>
            <span className="absolute bottom-8 text-[10px] tracking-[.28em] text-primary">
              GOLURA · YOUR DAILY GLOW
            </span>
          </div>
        </section>
        <section className="rounded-t-[3rem] bg-white/70 px-6 py-14 lg:px-12">
          <div className="mx-auto max-w-6xl">
            <div className="mb-9 text-center">
              <h2 className="serif text-3xl sm:text-4xl">{t('ritual')}</h2>
              <p className="mt-4 text-sm text-muted-foreground">
                {t('ritualText')}
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              {[
                { key: 'skin', icon: Droplets, bg: 'bg-blush/50' },
                { key: 'hair', icon: Leaf, bg: 'bg-[#e8ecdf]' },
                { key: 'body', icon: Sparkles, bg: 'bg-peach/40' },
              ].map((c) => (
                <div
                  key={c.key}
                  className={`${c.bg} flex min-h-36 flex-col items-center justify-center gap-4 rounded-2xl p-8`}
                >
                  <c.icon size={27} strokeWidth={1.2} />
                  <h3 className="text-lg">{t(c.key)}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </StoreShell>
  );
}
