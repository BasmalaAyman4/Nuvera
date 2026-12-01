import Link from 'next/link';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Globe2 } from 'lucide-react';
import logoImg from '@/assets/logo.png';
import { ShoppingNav } from '@/features/shopping/components/shopping-nav';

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
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-1 px-3 sm:px-6 lg:px-12">
          <Link href={`/${locale}`} className="block" aria-label="Golura home">
            <Image
              src={logoImg}
              alt="Nuvera"
              width={116}
              height={60}
              sizes="116px"
              className="h-15 w-[84px] object-contain sm:w-[116px]"
              priority
            />
          </Link>
          <nav
            aria-label={
              locale === 'ar' ? 'القائمة الرئيسية' : 'Main navigation'
            }
            className="flex items-center gap-1 text-xs font-medium text-foreground sm:gap-4 sm:text-sm"
          >
            <ShoppingNav locale={locale} />
            <Link
              href={`/${locale === 'ar' ? 'en' : 'ar'}${path}`}
              lang={locale === 'ar' ? 'en' : 'ar'}
              aria-label={
                locale === 'ar' ? 'Switch to English' : 'التحويل للعربية'
              }
              className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-white/70 px-2 transition-colors hover:bg-white"
            >
              <Globe2
                size={16}
                className="hidden text-primary sm:block"
                aria-hidden="true"
              />
              {locale === 'ar' ? 'EN' : 'ع'}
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
              alt="Nuvera"
              width={62}
              height={32}
              sizes="62px"
              className="h-8 w-auto object-contain opacity-85"
            />
          </Link>
          <p className="mt-2 text-xs text-muted-foreground">{t('footer')}</p>
        </div>
        <Link
          href={`/${locale}/delivery`}
          className="inline-flex min-h-11 items-center text-sm text-primary"
        >
          {locale === 'ar' ? 'معلومات التوصيل' : 'Delivery information'}
        </Link>
        <span className="text-[10px] tracking-[.2em] font-semibold text-primary uppercase">
          {t('tagline')}
        </span>
      </footer>
    </div>
  );
}
