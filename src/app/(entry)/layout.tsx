import '@/app/globals.css';
import { fontSans, fontArabic, fontSerif } from '@/lib/fonts';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fontSans.variable} ${fontArabic.variable} ${fontSerif.variable}`}
    >
      <body className="font-sans antialiased bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
