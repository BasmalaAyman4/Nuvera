import '@/app/globals.css';
import { Toaster } from 'sonner';
import { fontSans, fontArabic, fontSerif } from '@/lib/fonts';

export const metadata = {
  title: 'Golura Studio — Admin Dashboard',
  description: 'Manage products, catalog setup, and store configuration.',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${fontSans.variable} ${fontArabic.variable} ${fontSerif.variable}`}
    >
      <body className="font-sans antialiased bg-background text-foreground">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
