import type { Metadata } from 'next';
import './globals.css';
import { getServerLocale } from '@/i18n/server';
import { getDictionary } from '@/i18n';
import { LocaleProvider } from '@/components/providers/LocaleProvider';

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
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Sans+Thai:wght@400;500;600;700&family=Noto+Serif+SC:wght@500;700&family=Noto+Serif+Thai:wght@500;600;700&family=Playfair+Display:wght@500;700&display=swap"
        />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <LocaleProvider initialLocale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
