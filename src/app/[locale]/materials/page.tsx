import { setRequestLocale } from 'next-intl/server';
import Image from 'next/image';
import { getCopy } from '@/data/copy';
import { pageMetadata } from '@/lib/seo/metadata';
import { SupplierLibrary } from '@/components/materials/SupplierLibrary';
import type { Locale } from '@/types';
import { suppliers } from '@/data/materials/suppliers';
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, '/materials', 'seoMaterials');
}
export default async function MaterialsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getCopy(locale);
  return (
    <>
      <section className="hero page-hero">
        <Image src="/brand/hero-materials.jpg" alt={t.suppliersTitle} fill priority sizes="100vw" />
        <div className="container hero-content">
          <p className="eyebrow">{t.suppliersEyebrow}</p>
          <h1 className="whitespace-pre-line">{t.suppliersTitle}</h1>
        </div>
      </section>
      <section className="container section supplier-section">
        <SupplierLibrary
          suppliers={suppliers}
          locale={locale}
          contactLabel={locale === 'mn' ? 'Зөвлөгөө авах' : 'Get a consultation'}
        />
      </section>
    </>
  );
}
