import Image from 'next/image';
import { setRequestLocale } from 'next-intl/server';
import { getCopy } from '@/data/copy';
import { pageMetadata } from '@/lib/seo/metadata';
import { Eyebrow, ArrowLink } from '@/components/ui/Editorial';
import { Reveal } from '@/components/ui/Reveal';
import type { Locale } from '@/types';
import { CompanyHighlights } from '@/components/company/CompanyHighlights';
import { serviceSteps } from '@/data/company';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, '/about', 'seoAbout');
}
export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getCopy(locale);
  return (
    <>
      <section className="hero page-hero">
        <Image
          src="/brand/hero-about.jpg"
          alt={t.aboutTitle}
          fill
          priority
          sizes="100vw"
        />
        <div className="container hero-content">
          <p className="eyebrow">{t.aboutEyebrow}</p>
          <h1 className="whitespace-pre-line">{t.aboutTitle}</h1>
          <p className="hero-description">{t.aboutIntro}</p>
        </div>
      </section>
      <div className="container">
        <CompanyHighlights locale={locale} />
      </div>
      <section className="container section">
        <Reveal className="editorial-split">
          <div>
            <Eyebrow>{t.introEyebrow}</Eyebrow>
            <h2 className="section-title whitespace-pre-line">{t.aboutSectionTitle}</h2>
          </div>
          <div className="editorial-prose">
            <p>{t.aboutBody}</p>
            <p>{t.aboutSecond}</p>
            <p>{t.aboutSectionBody}</p>
            <ArrowLink href="/contact">
              {locale === 'mn' ? 'Бидэнтэй холбогдох' : 'Contact us'}
            </ArrowLink>
          </div>
        </Reveal>
      </section>
      <section id="manufacturing" className="container section craft-grid manufacturing-overview">
        <div className="craft-copy">
          <Eyebrow>{t.productionOverview}</Eyebrow>
          <h2 className="section-title whitespace-pre-line">{t.serviceTitle}</h2>
          <p className="section-copy">{t.productionOverviewBody}</p>
          <ArrowLink href="/contact">
            {locale === 'mn' ? 'Бидэнтэй холбогдох' : 'Contact us'}
          </ArrowLink>
        </div>
        <div className="craft-feature-photo">
          <Image
            src="/brand/about-hero.jpg"
            alt={t.serviceTitle}
            fill
            sizes="(max-width: 900px) 100vw, 46vw"
          />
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
