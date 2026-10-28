import Link from 'next/link';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Globe2 } from 'lucide-react';
import logoImg from '@/assets/logo.png';

export async function StoreShell({
  locale,
  children,
  path = '',
}: {
  locale: string;
  children: React.ReactNode;
  path?: string;
}) {
  const t = await getTranslations({ locale, namespace: 'store' });
  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-primary/10 bg-cream/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-12">
          <Link
            href={`/${locale}`}
            className="block"
            aria-label="Golura home"
          >
            <Image
              src={logoImg}
              alt="golura"
              width={150}
              height={44}
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>
          <nav
            aria-label={
              locale === 'ar' ? 'القائمة الرئيسية' : 'Main navigation'
            }
            className="flex items-center gap-7 text-sm font-medium text-foreground"
          >
            <Link
              href={`/${locale}/products`}
              className="hidden sm:block hover:text-primary transition-colors"
            >
              {t('collection')}
            </Link>
            <Link
              href={`/${locale === 'ar' ? 'en' : 'ar'}${path}`}
              lang={locale === 'ar' ? 'en' : 'ar'}
              className="flex items-center gap-2 rounded-xl bg-white/70 border border-border px-3 py-1.5 hover:bg-white transition-colors"
            >
              <Globe2 size={16} className="text-primary" />
              {t('language')}
            </Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 border-t border-primary/15 px-6 py-9 lg:px-12">
        <div>
          <Link href={`/${locale}`} className="block">
            <Image
              src={logoImg}
              alt="golura"
              width={120}
              height={36}
              className="h-8 w-auto object-contain opacity-85"
            />
          </Link>
          <p className="mt-2 text-xs text-muted-foreground">{t('footer')}</p>
        </div>
        <span className="text-[10px] tracking-[.2em] font-semibold text-primary uppercase">
          {t('tagline')}
        </span>
      </footer>
    </div>
  );
}
