'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { getCopy } from '@/data/copy';
import type { Locale, ProjectImage } from '@/types';

export interface ProjectLightboxHandle {
  open: (index: number, trigger: HTMLElement) => void;
}

export const ProjectLightbox = forwardRef<
  ProjectLightboxHandle,
  {
    images: ProjectImage[];
    locale: Locale;
    name: string;
    loop?: boolean;
  }
>(function ProjectLightbox({ images, locale, name, loop = true }, ref) {
  const t = getCopy(locale);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const image = images[active];

  useImperativeHandle(
    ref,
    () => ({
      open(index, element) {
        trigger.current = element;
        setActive(index);
        setOpen(true);
        dialog.current?.showModal();
      },
    }),
    [],
  );
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
  const move = (direction: number) =>
    setActive((index) =>
      loop
        ? (index + direction + images.length) % images.length
        : Math.max(0, Math.min(index + direction, images.length - 1)),
    );

  return (
    <dialog
      ref={dialog}
      className="gallery-lightbox"
      aria-label={`${name} · ${t.galleryTitle}`}
      onClose={() => {
        setOpen(false);
        trigger.current?.focus();
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          event.stopPropagation();
          move(1);
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          event.stopPropagation();
          move(-1);
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <div className="lightbox-top">
        <span>{name}</span>
        <button
          className="icon-button"
          autoFocus
          aria-label={t.closeGallery}
          onClick={() => dialog.current?.close()}
        >
          <X size={23} />
        </button>
      </div>
      {open && image && (
        <div className="lightbox-image">
          <Image
            key={image.id}
            src={image.src}
            alt={image.alt[locale]}
            fill
            sizes="100vw"
            quality={90}
            className="object-contain"
          />
        </div>
      )}
      <div className="lightbox-bottom">
        <p aria-live="polite">
          {active + 1} {t.imageOf} {images.length} <span>{image?.alt[locale]}</span>
        </p>
        <div>
          <button
            className="icon-button"
            disabled={images.length < 2 || (!loop && active === 0)}
            aria-label={t.previousImage}
            onClick={() => move(-1)}
          >
            <ArrowLeft size={21} />
          </button>
          <button
            className="icon-button"
            disabled={images.length < 2 || (!loop && active === images.length - 1)}
            aria-label={t.nextImage}
            onClick={() => move(1)}
          >
            <ArrowRight size={21} />
          </button>
        </div>
      </div>
    </dialog>
  );
});
