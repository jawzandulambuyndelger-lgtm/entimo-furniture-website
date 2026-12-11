import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/lib/i18n/routing';
import { copy } from '@/data/copy';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { siteUrl } from '@/lib/seo/metadata';
import '../../../public/fonts/fonts.css';
import '../globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'ENTIMO',
  icons: { icon: '/brand/entimo-logo-original.jpg' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#F4F1EB' };
export const dynamicParams = false;
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body>
        <NextIntlClientProvider locale={locale} messages={copy[locale]}>
          <Header />
          <main id="main">{children}</main>
          <Footer locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
