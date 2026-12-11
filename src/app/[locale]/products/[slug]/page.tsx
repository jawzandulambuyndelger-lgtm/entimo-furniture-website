import Image from 'next/image';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { ArrowLeft, Info } from 'lucide-react';
import { getCopy } from '@/data/copy';
import { products, getProduct, categoryNames } from '@/data/products';
import { materials } from '@/data/materials';
import { getProject } from '@/data/projects';
import { ProjectGallery } from '@/components/projects/ProjectGallery';
import { pageMetadata } from '@/lib/seo/metadata';
import { Link } from '@/lib/i18n/navigation';
import { ArrowLink, Eyebrow } from '@/components/ui/Editorial';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProductCard } from '@/components/products/ProductCatalog';
import type { Locale } from '@/types';

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const meta = pageMetadata(locale, `/products/${slug}`, 'seoProducts');
  return {
    ...meta,
    title: `${product.name[locale]} — ENTIMO`,
    description: product.description[locale],
    openGraph: {
      ...meta.openGraph,
      title: `${product.name[locale]} — ENTIMO`,
      description: product.description[locale],
      images: [{ url: product.image, alt: product.name[locale] }],
    },
    twitter: {
      ...meta.twitter,
      title: `${product.name[locale]} — ENTIMO`,
      description: product.description[locale],
      images: [product.image],
    },
  };
}
export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = getProduct(slug);
  if (!product) notFound();
  const t = getCopy(locale);
  const relatedProjects = (product.projectIds || []).map((id) => getProject(id)!).filter(Boolean);
  const projectPhotos = relatedProjects
    .flatMap((project) => project.images)
    .filter((image) => product.gallery.includes(image.src));
  return (
    <>
      <section className="container product-detail">
        <Link className="product-back" href="/products">
          <ArrowLeft size={14} />
          {t.back}
        </Link>
        <div className="product-detail-grid">
          <div className="product-gallery">
            {product.isDemo ? (
              <div className="demo-product-poster">
                <Image
                  src={product.image}
                  alt={`${t.demonstration} · ${product.name[locale]}`}
                  fill
                  className="object-contain"
                  sizes="(max-width:760px) 100vw, 55vw"
                  priority
                />
                <span className="image-tag">{t.demonstration}</span>
              </div>
            ) : (
              <ProjectGallery images={projectPhotos} locale={locale} name={product.name[locale]} />
            )}
          </div>
          <div className="product-info">
            <Eyebrow>
              {categoryNames[product.category][locale]}
              {product.isDemo && ` / ${t.sampleDesign}`}
            </Eyebrow>
            <h1>{product.name[locale]}</h1>
            <p>{product.description[locale]}</p>
            {product.isDemo && (
              <div className="notice">
                <Info size={14} />
                <p>{t.demoCollectionBody}</p>
              </div>
            )}
            <h2>{t.productMaterials}</h2>
            {product.configurationId ? (
              <>
                <div className="detail-materials">
                  {materials.slice(0, 7).map((material) => (
                    <Link
                      key={material.id}
                      href={`/configurator?product=${product.configurationId}&material=${material.id}`}
                      className="detail-material"
                    >
                      <Image
                        src={material.thumbnail}
                        alt={material.name[locale]}
                        width={54}
                        height={54}
                      />
                      {material.name[locale]}
                    </Link>
                  ))}
                </div>
                <p className="detail-note">{t.materialSample}</p>
                <p className="detail-note">{product.dimensions?.[locale] || t.productDimensions}</p>
                <ArrowLink href={`/configurator?product=${product.id}`} button>
                  {t.view3d}
                </ArrowLink>
              </>
            ) : (
              <>
                <p className="detail-note">{t.productAvailability}</p>
                <p className="detail-note">{t.noOfficialModel}</p>
                <ArrowLink href="/configurator">{t.independentDemo}</ArrowLink>
              </>
            )}
            <ArrowLink href={`/contact?product=${product.id}`} button className="button-outline">
              {t.quote}
            </ArrowLink>
          </div>
        </div>
        {relatedProjects.length > 0 && (
          <div className="detail-related section">
            <h2 className="section-title">{t.relatedProjects}</h2>
            <div className="project-grid">
              {relatedProjects.map((project) => (
                <ProjectCard key={project.id} project={project} locale={locale} heading="h3" />
              ))}
            </div>
          </div>
        )}
        <div className="detail-related section">
          <h2 className="section-title">{t.related}</h2>
          <div className="product-grid">
            {products
              .filter((item) => item.id !== product.id && item.isDemo === product.isDemo)
              .slice(0, 3)
              .map((item) => (
                <ProductCard key={item.id} product={item} heading="h3" />
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
