import { Plus_Jakarta_Sans, Cairo } from 'next/font/google';

// Next downloads these at build time and serves them from this app.
export const fontSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});
export const fontArabic = Cairo({
  subsets: ['arabic'],
  variable: '--font-cairo',
  display: 'swap',
  preload: false,
});
