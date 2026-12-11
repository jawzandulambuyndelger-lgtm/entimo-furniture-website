'use client';
import { useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowUpRight, Info } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';
import { categories, categoryNames, products } from '@/data/products';
import { getProductConfiguration } from '@/data/product-configurations';
import type { Category, Locale, Product } from '@/types';

export function ProductCard({
  product,
  heading = 'h2',
}: {
  product: Product;
  heading?: 'h2' | 'h3';
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const Heading = heading;
  const configuration = product.configurationId
    ? getProductConfiguration(product.configurationId)
    : undefined;
  return (
    <article className={`product-card ${product.isDemo ? 'demo-product-card' : ''}`}>
      <Link
        href={`/products/${product.slug}`}
        className="product-card-image block"
        aria-label={`${t('viewDetails')}: ${product.name[locale]}`}
      >
        <Image
          src={product.image}
          alt={product.name[locale]}
          fill
          sizes="(max-width: 760px) 46vw, 31vw"
        />
        {product.isDemo && (
          <>
            <span className="image-tag">{t('sampleDesign')}</span>
          </>
        )}
      </Link>
      <p className="product-card-category">{categoryNames[product.category][locale]}</p>
      <Heading>
        <Link href={`/products/${product.slug}`}>{product.name[locale]}</Link>
      </Heading>
      <p className="product-card-description">{product.description[locale]}</p>
      <div className="product-card-actions">
        <Link className="text-link" href={`/products/${product.slug}`}>
          {t('viewDetails')}
          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
        <Link
          className="text-link"
          href={
            configuration
              ? `/configurator?product=${configuration.id}`
              : `/contact?product=${product.id}`
          }
        >
          {t(configuration ? 'view3d' : 'quote')}
          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function ProductCatalog({
  initialCategory = 'all',
}: {
  initialCategory?: Category | 'all';
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [category, setCategory] = useState<Category | 'all'>(initialCategory);
  const filtered = category === 'all' ? products : products.filter((p) => p.category === category);
  const official = filtered.filter((product) => !product.isDemo);
  const demonstrations = filtered.filter((product) => product.isDemo);
  return (
    <section className="container catalog-section">
      <div className="notice catalog-notice">
        <Info size={15} aria-hidden="true" />
        <p>{t('catalogNote')}</p>
      </div>
      <div className="catalog-toolbar" aria-label={t('categoryField')}>
        <button
          className="filter-button"
          aria-pressed={category === 'all'}
          onClick={() => setCategory('all')}
        >
          {t('filterAll')}
        </button>
        {categories.map((item) => (
          <button
            key={item}
            className="filter-button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {categoryNames[item][locale]}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {official.length > 0 && (
          <>
            <h2 className="catalog-group-title">{t('projectFurniture')}</h2>
            <div className="product-grid">
              {official.map((product) => (
                <ProductCard key={product.id} product={product} heading="h3" />
              ))}
            </div>
          </>
        )}
        {demonstrations.length > 0 && (
          <div className="demo-catalog">
            <h2 className="catalog-group-title">{t('demoCollectionTitle')}</h2>
            <p className="section-copy mb-8">{t('demoCollectionBody')}</p>
            <div className="product-grid">
              {demonstrations.map((product) => (
                <ProductCard key={product.id} product={product} heading="h3" />
              ))}
            </div>
          </div>
        )}
        {filtered.length === 0 && (
          <div className="category-pending">
            <h2>{t('categoryPending')}</h2>
            <p>{t('categoryPendingBody')}</p>
            <Link className="text-link" href={`/contact?category=${category}`}>
              {t('quote')}
              <ArrowUpRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
