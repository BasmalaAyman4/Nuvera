import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import '@/app/globals.css';
import { fontSans, fontArabic, fontSerif } from '@/lib/fonts';

export const metadata = {
  title: 'golura — Your Daily Glow',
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
      className={`${fontSans.variable} ${fontArabic.variable} ${fontSerif.variable}`}
    >
      <body
        className={`antialiased bg-background text-foreground ${
          locale === 'ar' ? 'font-arabic' : 'font-sans'
        }`}
      >
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
