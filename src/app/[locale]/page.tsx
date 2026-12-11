import Image from 'next/image';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ArrowDown } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';
import { getCopy } from '@/data/copy';
import { projects } from '@/data/projects';
import { materials } from '@/data/materials';
import { routing } from '@/lib/i18n/routing';
import { pageMetadata, siteUrl } from '@/lib/seo/metadata';
import { Eyebrow, ArrowLink } from '@/components/ui/Editorial';
import { Reveal } from '@/components/ui/Reveal';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { company } from '@/lib/company';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return pageMetadata(locale === 'en' ? 'en' : 'mn', '', 'metaHome');
}
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = getCopy(locale);
  const sampleSurfaces = [materials[0], materials[6], materials[1], materials[3]];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FurnitureStore',
    name: 'ENTIMO Furniture Industry',
    legalName: t.legalName,
    foundingDate: '2021-05-04',
    logo: `${siteUrl}/brand/entimo-logo.png`,
    telephone: [company.phone, company.secondaryPhone],
    email: company.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.address[locale],
      addressLocality: 'Ulaanbaatar',
      addressCountry: 'MN',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: company.hours.opens,
        closes: company.hours.closes,
      },
    ],
    sameAs: [company.facebook, company.instagram].filter(Boolean),
    url: siteUrl,
    description: t.metaDescription,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <section className="hero">
        <Image src="/brand/hero-home.jpg" alt={t.heroTitle} fill priority sizes="100vw" quality={88} />
        <div className="container">
          <div className="hero-content">
            <Eyebrow>{t.heroEyebrow}</Eyebrow>
            <h1 className="whitespace-pre-line">{t.heroTitle}</h1>
            <p className="hero-description">{t.heroDescription}</p>
            <div className="hero-actions">
              <ArrowLink href="/projects" button className="button-light">
                {t.projectCta}
              </ArrowLink>
            </div>
          </div>
        </div>
        <div className="hero-bottom">
          <a href="#introduction" className="hero-scroll">
            <ArrowDown strokeWidth={1.2} aria-hidden="true" />
            {t.scroll}
          </a>
        </div>
      </section>
      <section id="introduction" className="container section">
        <Reveal className="brand-intro">
          <div>
            <Eyebrow>{t.introEyebrow}</Eyebrow>
            <h2 className="section-title whitespace-pre-line mt-5">{t.introTitle}</h2>
          </div>
          <div>
            <p className="section-copy">{t.introBody}</p>
            <ArrowLink href="/about">{t.introLink}</ArrowLink>
          </div>
        </Reveal>
      </section>
      <section className="container section">
        <div className="craft-grid">
          <Reveal className="craft-copy">
            <Eyebrow>{t.craftEyebrow}</Eyebrow>
            <h2 className="section-title whitespace-pre-line">{t.craftTitle}</h2>
            <p className="section-copy">{t.craftBody}</p>
            <ArrowLink href="/about#manufacturing">{t.craftCta}</ArrowLink>
          </Reveal>
          <Reveal>
            <div className="craft-feature-photo">
              <Image
                src="/brand/hero-about.jpg"
                alt={t.craftTitle}
                fill
                sizes="(max-width: 900px) 100vw, 46vw"
              />
            </div>
          </Reveal>
        </div>
      </section>
      <section className="container section project-teaser">
        <Reveal className="section-header">
          <div>
            <Eyebrow>{t.projectEyebrow}</Eyebrow>
            <h2 className="section-title whitespace-pre-line">{t.projectTitle}</h2>
          </div>
          <p className="section-copy">{t.projectBody}</p>
        </Reveal>
        <div className="project-grid home-project-grid">
          {projects.slice(0, 3).map((project) => (
            <ProjectCard key={project.id} project={project} locale={locale} heading="h3" />
          ))}
        </div>
        <div className="collection-all">
          <ArrowLink href="/projects" button>
            {t.projectCta}
          </ArrowLink>
        </div>
      </section>
      <section className="material-home section">
        <div className="container material-home-grid">
          <Reveal>
            <Eyebrow>{t.materialEyebrow}</Eyebrow>
            <h2 className="section-title whitespace-pre-line">{t.materialTitle}</h2>
            <p className="section-copy">{t.materialBody}</p>
            <ArrowLink href="/materials">{t.materialCta}</ArrowLink>
          </Reveal>
          <Reveal>
            <div className="material-mosaic">
              {sampleSurfaces.map((material) => (
                <Link
                  key={material.id}
                  href="/materials"
                  className="material-tile"
                >
                  <Image
                    src={material.thumbnail}
                    alt={material.name[locale]}
                    fill
                    sizes="(max-width: 760px) 42vw, 23vw"
                  />
                  <span>{material.name[locale]}</span>
                </Link>
              ))}
            </div>
            <p className="material-home-note">{t.materialSample}</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
