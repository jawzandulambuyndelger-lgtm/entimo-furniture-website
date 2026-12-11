import Image from 'next/image';
import { setRequestLocale } from 'next-intl/server';
import { getCopy } from '@/data/copy';
import { pageMetadata } from '@/lib/seo/metadata';
import { company } from '@/lib/company';
import type { Locale } from '@/types';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, '/contact', 'seoContact');
}
export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getCopy(locale);
  const published = company.phone || company.email || company.address[locale];
  return (
    <>
      <section className="hero page-hero">
        <Image src="/brand/hero-contact.jpg" alt={t.contactPageTitle} fill priority sizes="100vw" />
        <div className="container hero-content">
          <p className="eyebrow">{t.contactPageEyebrow}</p>
          <h1 className="whitespace-pre-line">{t.contactPageTitle}</h1>
          <p className="hero-description">{t.contactPageIntro}</p>
        </div>
      </section>
      <section className="container section contact-layout pb-24">
        <aside className="contact-details">
          <h2>{locale === 'mn' ? 'Бидэнтэй холбогдох' : 'Contact us'}</h2>
          {published ? (
            <dl>
              {company.phone && (
                <>
                  <dt>{t.phone}</dt>
                  <dd>
                    <a href={`tel:${company.phone.replace(/[^+\d]/g, '')}`}>{company.phone}</a>
                    <br />
                    <a href={`tel:${company.secondaryPhone.replace(/[^+\d]/g, '')}`}>
                      {company.secondaryPhone}
                    </a>
                  </dd>
                </>
              )}
              {company.email && (
                <>
                  <dt>{t.email}</dt>
                  <dd>
                    <a href={`mailto:${company.email}`}>{company.email}</a>
                  </dd>
                </>
              )}
              {company.address[locale] && (
                <>
                  <dt>{t.showroom}</dt>
                  <dd>{company.address[locale]}</dd>
                </>
              )}
              <dt>{t.openingHours}</dt>
              <dd>
                {t.daily} · {company.hours.opens}–{company.hours.closes}
              </dd>
              {(company.facebook || company.instagram) && (
                <>
                  <dt>{locale === 'mn' ? 'Сошиал хаяг' : 'Social'}</dt>
                  <dd className="flex flex-wrap items-center gap-6">
                    {company.facebook && (
                      <a
                        className="text-link"
                        href={company.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t.facebook} ↗
                      </a>
                    )}
                    {company.instagram && (
                      <a
                        className="text-link"
                        href={company.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t.instagram} ↗
                      </a>
                    )}
                  </dd>
                </>
              )}
            </dl>
          ) : (
            <div className="notice">
              <strong>{t.detailsPending}</strong>
              <p>{t.detailsPendingBody}</p>
            </div>
          )}
        </aside>
        <div>
          <div className="showroom-map">
            <iframe
              title={t.mapTitle}
              src={`${company.mapEmbed}&hl=${locale}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </>
  );
}
