import type { Metadata } from 'next';
import {
  Inter,
  Noto_Sans_SC,
  Noto_Sans_Thai,
  Noto_Serif_SC,
  Noto_Serif_Thai,
  Playfair_Display,
} from 'next/font/google';
import './globals.css';
import { getServerLocale } from '@/i18n/server';
import { getDictionary } from '@/i18n';
import { LocaleProvider } from '@/components/providers/LocaleProvider';

const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans-thai',
});

const notoSerifThai = Noto_Serif_Thai({
  subsets: ['thai', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-noto-serif-thai',
});

const notoSansSC = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-noto-sans-sc',
});

const notoSerifSC = Noto_Serif_SC({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-noto-serif-sc',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
});

export function generateMetadata(): Metadata {
  const locale = getServerLocale();
  const dict = getDictionary(locale);
  return {
    title: {
      default: `${dict.meta.siteName} | ${dict.meta.chineseName}`,
      template: `%s | ${dict.meta.siteNameShort}`,
    },
    description: dict.meta.description,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = getServerLocale();

  return (
    <html
      lang={locale}
      className={`${notoSansThai.variable} ${notoSerifThai.variable} ${notoSansSC.variable} ${notoSerifSC.variable} ${inter.variable} ${playfair.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        <LocaleProvider initialLocale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
