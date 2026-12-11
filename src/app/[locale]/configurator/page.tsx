import Image from 'next/image';
import { setRequestLocale } from 'next-intl/server';
import { getCopy } from '@/data/copy';
import { pageMetadata } from '@/lib/seo/metadata';
import { selectionFromSearch, type SearchValues } from '@/lib/configuration';
import { ProductConfigurator } from '@/components/configurator/ProductConfigurator';
import type { Locale } from '@/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, '/configurator', 'seoConfigurator');
}
export default async function ConfiguratorPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<SearchValues>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getCopy(locale);
  const selection = selectionFromSearch(await searchParams);
  return (
    <div className="configurator-page">
      <section className="hero page-hero">
        <Image src="/brand/hero-3d.jpg" alt={t.configuratorTitle} fill priority sizes="100vw" />
        <div className="container hero-content">
          <p className="eyebrow">{t.configuratorEyebrow}</p>
          <h1 className="whitespace-pre-line">{t.configuratorTitle}</h1>
          <p className="hero-description">{t.configuratorIntro}</p>
        </div>
      </section>
      <ProductConfigurator key={JSON.stringify(selection)} initial={selection} />
    </div>
  );
}
