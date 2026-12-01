import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import '@/app/globals.css';
import { fontSans, fontArabic } from '@/lib/fonts';

export const metadata = {
  title: 'Nuvera — Your Daily Glow',
  description: 'Skincare, haircare and beauty. Your daily glow.',
};

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== 'en' && locale !== 'ar') notFound();
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={`${fontSans.variable} ${fontArabic.variable}`}
    >
      <body
        className={`antialiased bg-background text-foreground ${
          locale === 'ar' ? 'font-arabic' : 'font-sans'
        }`}
      >
        {children}
      </body>
    </html>
  );
}
