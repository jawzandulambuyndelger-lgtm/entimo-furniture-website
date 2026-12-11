import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';
import { getCopy } from '@/data/copy';
import type { Locale, Project } from '@/types';
import { ProjectBookEntry } from './ProjectBookEntry';

export function ProjectCard({
  project,
  locale,
  heading = 'h2',
  bookInteraction = false,
}: {
  project: Project;
  locale: Locale;
  heading?: 'h2' | 'h3';
  bookInteraction?: boolean;
}) {
  const t = getCopy(locale);
  const Heading = heading;
  const content = (
    <>
      <Link href={`/projects/${project.id}`} className="project-card-photo">
        <Image
          src={project.cover.src}
          alt={project.cover.alt[locale]}
          fill
          sizes="(max-width: 760px) 100vw, 48vw"
        />
        <span className="image-tag">
          {project.grouping ||
            t[project.type === 'commercial' ? 'commercialLabel' : 'residential']}
        </span>
        <span className="project-photo-count">
          {String(project.images.length).padStart(2, '0')} {t.galleryCount}
        </span>
      </Link>
      <div className="project-card-heading">
        <Heading>
          <Link href={`/projects/${project.id}`}>{project.name[locale]}</Link>
        </Heading>
        <ArrowUpRight size={22} strokeWidth={1} aria-hidden="true" />
      </div>
      <p className="project-property">{project.property[locale]}</p>
      <p className="project-card-description">{project.description[locale]}</p>
      <Link className="text-link" href={`/projects/${project.id}`}>
        {t.projectDetail}
        <ArrowUpRight size={15} aria-hidden="true" />
      </Link>
    </>
  );
  return bookInteraction ? (
    <ProjectBookEntry id={project.id} name={project.name[locale]}>
      {content}
    </ProjectBookEntry>
  ) : (
    <article className="project-card" data-project={project.id}>
      {content}
    </article>
  );
}
