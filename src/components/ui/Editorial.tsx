import Image from 'next/image';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';
import { getCopy } from '@/data/copy';
import type { Locale, ProjectImage } from '@/types';

export function ProjectPhoto({
  image,
  locale,
  caption,
  className = '',
  priority = false,
}: {
  image: ProjectImage;
  locale: Locale;
  caption?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <figure className={`project-photograph ${className}`}>
      <div className="project-photograph-frame">
        <Image
          src={image.src}
          alt={image.alt[locale]}
          fill
          sizes="(max-width: 760px) 100vw, 70vw"
          priority={priority}
        />
      </div>
      <figcaption>{caption || getCopy(locale).projectDetailPhoto}</figcaption>
    </figure>
  );
}

export function Eyebrow({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <p className={`eyebrow ${className}`}>{children}</p>;
}

export function ArrowLink({
  href,
  children,
  className = '',
  button = false,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  button?: boolean;
}) {
  return (
    <Link href={href} className={`${button ? 'button' : 'text-link'} ${className}`}>
      {children}
      <ArrowUpRight size={17} strokeWidth={1.4} aria-hidden="true" />
    </Link>
  );
}

export function ReferenceImage({
  src,
  alt,
  locale,
  className = '',
  priority = false,
  sizes = '(max-width: 760px) 100vw, 50vw',
  label = true,
}: {
  src: string;
  alt: string;
  locale: Locale;
  className?: string;
  priority?: boolean;
  sizes?: string;
  label?: boolean;
}) {
  return (
    <div className={`reference-image ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      {label && <span className="reference-label">{getCopy(locale).inspiration}</span>}
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="page-intro container">
      <Eyebrow>{eyebrow}</Eyebrow>
      <div className="page-intro-grid">
        <h1 className="display-title whitespace-pre-line">{title}</h1>
        <div className="page-intro-copy">
          {description && <p>{description}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}

export function ContactCTA({ locale }: { locale: Locale }) {
  const t = getCopy(locale);
  return (
    <section className="contact-cta">
      <div className="container">
        <Eyebrow>{t.contactEyebrow}</Eyebrow>
        <div className="contact-cta-grid">
          <h2 className="section-title whitespace-pre-line">{t.contactTitle}</h2>
          <div>
            <p>{t.contactBody}</p>
            <ArrowLink href="/contact" button className="button-light">
              {t.contactCta}
            </ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export { ArrowDown, ArrowRight, ArrowUpRight };
