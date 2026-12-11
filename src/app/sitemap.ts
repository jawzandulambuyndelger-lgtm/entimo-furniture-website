import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/seo/metadata';
import { products } from '@/data/products';
import { projects } from '@/data/projects';
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '',
    '/about',
    '/products',
    '/configurator',
    '/manufacturing',
    '/projects',
    '/materials',
    '/contact',
    ...products.map((p) => `/products/${p.slug}`),
    ...projects.map((p) => `/projects/${p.id}`),
  ];
  return paths.flatMap((path) =>
    (['mn', 'en'] as const).map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      changeFrequency: 'monthly' as const,
      priority: path ? 0.7 : 1,
      alternates: { languages: { mn: `${siteUrl}/mn${path}`, en: `${siteUrl}/en${path}` } },
    })),
  );
}
