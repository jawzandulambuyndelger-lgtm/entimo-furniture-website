import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { projects, getProject } from '@/data/projects';
import { getCopy } from '@/data/copy';
import { pageMetadata, siteUrl } from '@/lib/seo/metadata';
import { ProjectBookViewer } from '@/components/projects/ProjectBookViewer';
import { ProjectCard } from '@/components/projects/ProjectCard';
import type { Locale } from '@/types';

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const meta = pageMetadata(locale, `/projects/${slug}`, 'seoProjects');
  const title = `${project.name[locale]} — ENTIMO`;
  return {
    ...meta,
    title,
    description: project.description[locale],
    openGraph: {
      ...meta.openGraph,
      title,
      description: project.description[locale],
      images: [
        {
          url: project.cover.src,
          width: project.cover.width,
          height: project.cover.height,
          alt: project.cover.alt[locale],
        },
      ],
    },
    twitter: {
      ...meta.twitter,
      title,
      description: project.description[locale],
      images: [project.cover.src],
    },
  };
}
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const project = getProject(slug);
  if (!project) notFound();
  const t = getCopy(locale);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.name[locale],
    description: project.description[locale],
    url: `${siteUrl}/${locale}/projects/${project.id}`,
    image: project.images.map((photo) => `${siteUrl}${photo.src}`),
    creator: { '@type': 'Organization', name: 'ENTIMO Furniture Industry' },
    inLanguage: locale,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <section className="container project-gallery-section pt-32">
        <ProjectBookViewer key={project.id} project={project} locale={locale} />
      </section>
      <section className="container section">
        <div className="section-header">
          <h2 className="section-title">{t.relatedProjectsTitle}</h2>
        </div>
        <div className="project-grid">
          {projects
            .filter((item) => item.id !== project.id)
            .slice(0, 2)
            .map((item) => (
              <ProjectCard key={item.id} project={item} locale={locale} heading="h3" />
            ))}
        </div>
      </section>
    </>
  );
}
