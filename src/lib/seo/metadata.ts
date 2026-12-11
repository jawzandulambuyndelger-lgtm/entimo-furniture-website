import type { Metadata } from 'next';
import { getCopy, type CopyKey } from '@/data/copy';
import type { Locale } from '@/types';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://entimo.furniture').replace(
  /\/$/,
  '',
);

export function pageMetadata(locale: Locale, path: string, key: CopyKey): Metadata {
  const t = getCopy(locale);
  const title = path ? `${t[key]} — ENTIMO` : t.metaHome;
  return {
    title,
    description: t.metaDescription,
    alternates: {
      canonical: `${siteUrl}/${locale}${path}`,
      languages: {
        mn: `${siteUrl}/mn${path}`,
        en: `${siteUrl}/en${path}`,
        'x-default': `${siteUrl}/mn${path}`,
      },
    },
    openGraph: {
      title,
      description: t.metaDescription,
      url: `${siteUrl}/${locale}${path}`,
      siteName: 'ENTIMO',
      locale: locale === 'mn' ? 'mn_MN' : 'en_US',
      alternateLocale: locale === 'mn' ? 'en_US' : 'mn_MN',
      type: 'website',
      images: [{ url: '/images/og.jpg', width: 1200, height: 630, alt: 'ENTIMO' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: t.metaDescription,
      images: ['/images/og.jpg'],
    },
  };
}
