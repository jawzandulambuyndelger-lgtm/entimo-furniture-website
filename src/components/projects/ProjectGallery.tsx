'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { Expand } from 'lucide-react';
import { getCopy } from '@/data/copy';
import type { Locale, ProjectImage } from '@/types';
import { ProjectLightbox, type ProjectLightboxHandle } from './ProjectLightbox';

export function ProjectGallery({
  images,
  locale,
  name,
}: {
  images: ProjectImage[];
  locale: Locale;
  name: string;
}) {
  const t = getCopy(locale);
  const lightbox = useRef<ProjectLightboxHandle>(null);
  return (
    <>
      <div className="project-gallery" data-gallery={name}>
        {images.map((photo, index) => (
          <figure key={photo.id}>
            <button
              className="gallery-thumbnail"
              aria-label={`${t.openImage} ${index + 1}: ${photo.alt[locale]}`}
              onClick={(event) => lightbox.current?.open(index, event.currentTarget)}
            >
              <Image
                src={photo.src}
                alt={photo.alt[locale]}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 760px) 100vw, 48vw"
              />
              <span className="gallery-expand">
                <Expand size={18} aria-hidden="true" />
              </span>
            </button>
            <figcaption>
              <span>{String(index + 1).padStart(2, '0')}</span>
              {photo.alt[locale]}
            </figcaption>
          </figure>
        ))}
      </div>
      <ProjectLightbox ref={lightbox} images={images} locale={locale} name={name} />
    </>
  );
}
