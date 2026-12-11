import Image from 'next/image';
import { setRequestLocale } from 'next-intl/server';
import { getCopy } from '@/data/copy';
import { pageMetadata } from '@/lib/seo/metadata';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { projects } from '@/data/projects';
import type { Locale } from '@/types';
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, '/projects', 'seoProjects');
}
export default async function ProjectsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getCopy(locale);
  return (
    <>
      <section className="hero page-hero">
        <Image src="/brand/hero-projects.jpg" alt={t.projectsTitle} fill priority sizes="100vw" />
        <div className="container hero-content">
          <p className="eyebrow">{t.projectsEyebrow}</p>
          <h1 className="whitespace-pre-line">{t.projectsTitle}</h1>
          <p className="hero-description">{t.projectsIntro}</p>
        </div>
      </section>
      <section className="container projects-editorial-intro">
        <div className="projects-editorial-intro-inner">
          <h2 className="section-title">
            {locale === 'mn' ? 'Бидний бүтээсэн орон зай.' : 'Spaces We Have Crafted.'}
          </h2>
          <p className="section-copy">
            {locale === 'mn'
              ? 'Орон сууц, амины орон сууц болон үйлчилгээний орчны тавилгын шийдлүүдтэй танилцаарай. Төсөл бүр өөрийн онцлог, хэрэгцээнд тохирсон хийц, зохион байгуулалттай.'
              : 'Explore furniture solutions for apartments, private residences, and commercial spaces. Each project is tailored in craft and layout to its own character and needs.'}
          </p>
        </div>
      </section>
      <section className="container project-grid portfolio-grid" aria-label={t.projects}>
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} locale={locale} bookInteraction />
        ))}
      </section>
    </>
  );
}
