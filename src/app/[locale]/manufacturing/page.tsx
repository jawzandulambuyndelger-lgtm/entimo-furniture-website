import { setRequestLocale } from 'next-intl/server';
import { getCopy } from '@/data/copy';
import { pageMetadata } from '@/lib/seo/metadata';
import { PageIntro, Eyebrow, ProjectPhoto, ArrowLink } from '@/components/ui/Editorial';
import { Reveal } from '@/components/ui/Reveal';
import type { Locale } from '@/types';
import { CompanyHighlights } from '@/components/company/CompanyHighlights';
import { serviceSteps } from '@/data/company';
import { projectImage } from '@/data/projects';
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, '/manufacturing', 'seoManufacturing');
}
export default async function ManufacturingPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getCopy(locale);
  return (
    <>
      <PageIntro
        eyebrow={t.manufacturingEyebrow}
        title={t.manufacturingTitle}
        description={t.manufacturingIntro}
      />
      <div className="container">
        <CompanyHighlights locale={locale} compact />
      </div>
      <section className="container section craft-grid manufacturing-overview">
        <ProjectPhoto
          image={projectImage('casa-da-vinci-127', 4)}
          locale={locale}
          caption={`CASA DA VINCI · 127 ${t.squareMetres} · ${t.projectDetailPhoto}`}
        />
        <div className="craft-copy">
          <Eyebrow>{t.productionOverview}</Eyebrow>
          <h2 className="section-title whitespace-pre-line">{t.serviceTitle}</h2>
          <p className="section-copy">{t.productionOverviewBody}</p>
          <div className="notice">
            <strong>{t.factoryPhotoPending}</strong>
            <p>{t.factoryPhotoPendingBody}</p>
          </div>
          <ArrowLink href="/contact">{t.serviceCta}</ArrowLink>
        </div>
      </section>
      <section className="container pb-24">
        <div className="section-header">
          <div>
            <Eyebrow>{t.manufacturing}</Eyebrow>
            <h2 className="section-title whitespace-pre-line">{t.processTitle}</h2>
          </div>
        </div>
        <div className="process-list">
          {serviceSteps.map(({ title, description }, index) => (
            <Reveal key={title.en} className="process-item">
              <span>0{index + 1}</span>
              <h3>{title[locale]}</h3>
              <p>{description[locale]}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
