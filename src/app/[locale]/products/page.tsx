import { setRequestLocale } from 'next-intl/server';
import { getCopy } from '@/data/copy';
import { PageIntro } from '@/components/ui/Editorial';
import { ProductCatalog } from '@/components/products/ProductCatalog';
import { pageMetadata } from '@/lib/seo/metadata';
import type { Locale } from '@/types';
import { categories } from '@/data/products';
import type { Category } from '@/types';
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, '/products', 'seoProducts');
}
export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getCopy(locale);
  const search = await searchParams;
  const category = categories.includes(search.category as Category)
    ? (search.category as Category)
    : 'all';
  return (
    <>
      <PageIntro eyebrow={t.catalogEyebrow} title={t.catalogTitle} description={t.catalogBody} />
      <ProductCatalog key={category} initialCategory={category} />
    </>
  );
}
