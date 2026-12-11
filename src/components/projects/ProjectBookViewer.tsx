'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Expand } from 'lucide-react';
import { getCopy } from '@/data/copy';
import { bookCopy, bookCraftNotes } from '@/data/projects/book-copy';
import { Link, useRouter } from '@/lib/i18n/navigation';
import {
  BOOK_ENTRY_KEY,
  BOOK_SINGLE_PAGE_QUERY,
  BOOK_TURN_DURATION,
  getBookView,
  type BookPage,
} from '@/lib/project-book';
import { ProjectLightbox, type ProjectLightboxHandle } from './ProjectLightbox';
import type { Locale, Project, ProjectImage } from '@/types';

const subscribe = (callback: () => void) => {
  const media = window.matchMedia(BOOK_SINGLE_PAGE_QUERY);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
};
const singleSnapshot = () => window.matchMedia(BOOK_SINGLE_PAGE_QUERY).matches;
const imageSizes = '(max-width: 760px) 90vw, 45vw';

function BookPhotograph({
  image,
  locale,
  interactive,
  onOpen,
}: {
  image: ProjectImage;
  locale: Locale;
  interactive: boolean;
  onOpen?: (element: HTMLElement) => void;
}) {
  const [failed, setFailed] = useState(false);
  const copy = bookCopy[locale];
  const contents = (
    <>
      <Image
        src={image.src}
        alt={interactive ? image.alt[locale] : ''}
        fill
        sizes={imageSizes}
        loading="eager"
        onError={() => setFailed(true)}
      />
      {interactive && (
        <span className="book-photo-expand">
          <Expand size={16} aria-hidden="true" />
        </span>
      )}
    </>
  );
  if (failed)
    return (
      <div className="book-photo-error">
        <p>{copy.unavailable}</p>
        {interactive && (
          <a href={image.src} target="_blank" rel="noopener noreferrer">
            {copy.openOriginal} ↗
          </a>
        )}
      </div>
    );
  return interactive ? (
    <button
      className="book-photo-open"
      aria-label={`${getCopy(locale).openImage}: ${image.alt[locale]}`}
      onClick={(event) => onOpen?.(event.currentTarget)}
    >
      {contents}
    </button>
  ) : (
    <div className="book-photo-open">{contents}</div>
  );
}

function BookPageContent({
  page,
  number,
  project,
  locale,
  interactive = false,
  onOpen,
}: {
  page: BookPage;
  number: number;
  project: Project;
  locale: Locale;
  interactive?: boolean;
  onOpen?: (index: number, element: HTMLElement) => void;
}) {
  const t = getCopy(locale);
  if (page.kind === 'photo') {
    const image = project.images[page.imageIndex];
    return (
      <figure className="book-photo-page">
        <BookPhotograph
          key={image.id}
          image={image}
          locale={locale}
          interactive={interactive}
          onOpen={(element) => onOpen?.(page.imageIndex, element)}
        />
        <figcaption>{image.alt[locale]}</figcaption>
        <span className="book-printed-number" aria-hidden="true">
          {String(number).padStart(2, '0')}
        </span>
      </figure>
    );
  }
  return (
    <div className={`book-story-page ${page.kind === 'closing' ? 'book-story-ending' : ''}`}>
      <p className="eyebrow">
        {page.kind === 'closing' ? bookCopy[locale].end : project.grouping || t.projects}
      </p>
      <h3>{project.name[locale]}</h3>
      <p className="book-story-property">{project.property[locale]}</p>
      <p>
        {page.kind === 'closing'
          ? project.scope[locale]
          : (bookCraftNotes[project.id]?.[locale] ?? project.description[locale])}
      </p>
      {page.kind !== 'closing' && (
        <dl className="company-facts mt-4">
          <div>
            <dt>{t.projectScope}</dt>
            <dd>{project.scope[locale]}</dd>
          </div>
          {project.developer && (
            <div>
              <dt>{t.developerLabel}</dt>
              <dd>{project.developer}</dd>
            </div>
          )}
          {project.grouping && (
            <div>
              <dt>{t.projectGroup}</dt>
              <dd>{project.grouping}</dd>
            </div>
          )}
          {project.location && (
            <div>
              <dt>{t.locationLabel}</dt>
              <dd>{project.location[locale]}</dd>
            </div>
          )}
        </dl>
      )}
      <span className="book-printed-number" aria-hidden="true">
        {String(number).padStart(2, '0')}
      </span>
    </div>
  );
}

type Turn = { target: number; direction: 1 | -1; single: boolean; key: number };

export function ProjectBookViewer({ project, locale }: { project: Project; locale: Locale }) {
  const t = getCopy(locale);
  const copy = bookCopy[locale];
  const router = useRouter();
  const single = useSyncExternalStore(subscribe, singleSnapshot, () => false);
  const [imageIndex, setImageIndex] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const root = useRef<HTMLElement>(null);
  const lightbox = useRef<ProjectLightboxHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<Turn | null>(null);
  const sequence = useRef(0);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const instructionsId = useId();
  const view = getBookView(imageIndex, project.images.length, single);
  const target = turn ? getBookView(turn.target, project.images.length, single) : view;

  const finish = useCallback(() => {
    const completed = pending.current;
    if (!completed) return;
    pending.current = null;
    if (timer.current) clearTimeout(timer.current);
    setImageIndex(completed.target);
    setTurn(null);
    root.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    let frame = 0;
    try {
      const saved = sessionStorage.getItem(BOOK_ENTRY_KEY);
      const entry = saved ? JSON.parse(saved) : null;
      if (
        entry?.id === project.id &&
        entry.from === `/${locale}/projects` &&
        Date.now() - entry.created < 60_000
      ) {
        frame = requestAnimationFrame(() => {
          sessionStorage.removeItem(BOOK_ENTRY_KEY);
          root.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
          root.current?.focus({ preventScroll: true });
          if (root.current) root.current.dataset.entered = 'true';
        });
      }
    } catch {
      /* Direct project links and private browsing keep normal page navigation. */
    }
    return () => cancelAnimationFrame(frame);
  }, [locale, project.id]);

  useEffect(() => {
    const layout = window.matchMedia(BOOK_SINGLE_PAGE_QUERY);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => finish();
    layout.addEventListener('change', onChange);
    reduced.addEventListener('change', onChange);
    return () => {
      layout.removeEventListener('change', onChange);
      reduced.removeEventListener('change', onChange);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [finish]);

  function move(direction: 1 | -1) {
    const next = direction === 1 ? view.next : view.previous;
    if (pending.current || next === null) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setImageIndex(next);
      return;
    }
    const active: Turn = { target: next, direction, single, key: ++sequence.current };
    pending.current = active;
    setTurn(active);
    // Animation events normally settle the sheet; this covers interrupted rendering.
    timer.current = setTimeout(finish, BOOK_TURN_DURATION + 120);
  }

  function back() {
    router.push('/projects');
  }
  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest('dialog,input,textarea,select')) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      back();
    }
  }
  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.isPrimary && (event.pointerType === 'touch' || event.pointerType === 'pen'))
      pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }
  function pointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    pointer.current = null;
    if (!start || start.id !== event.pointerId) return;
    const x = event.clientX - start.x,
      y = event.clientY - start.y;
    if (Math.abs(x) < 48 || Math.abs(x) < Math.abs(y) * 1.3) return;
    suppressClickUntil.current = event.timeStamp + 400;
    move(x < 0 ? 1 : -1);
  }

  if (!project.images.length) return null;
  const left =
    single && turn ? target.pages[0] : turn?.direction === -1 ? target.pages[0] : view.pages[0];
  const right = turn?.direction === 1 ? target.pages[1] : view.pages[1];
  const front = single ? view.pages[0] : turn?.direction === 1 ? view.pages[1] : view.pages[0];
  const rear = single ? target.pages[0] : turn?.direction === 1 ? target.pages[0] : target.pages[1];
  const adjacent = [view.previous, view.next]
    .filter((index): index is number => index !== null)
    .flatMap((index) => getBookView(index, project.images.length, single).photos);
  const photoRange = view.photos.map((index) => index + 1).join('–');
  return (
    <section
      ref={root}
      className="project-book-reader"
      aria-label={`${project.name[locale]} · ${copy.label}`}
      aria-describedby={instructionsId}
      aria-keyshortcuts="ArrowLeft ArrowRight"
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-busy={Boolean(turn)}
      data-project-book={project.id}
      data-view={single ? 'single' : 'spread'}
      data-current-page={view.start}
      data-total-pages={view.total}
      data-photo-count={project.images.length}
      data-turning={turn ? (turn.direction === 1 ? 'next' : 'previous') : 'false'}
      style={{ '--book-turn-duration': `${BOOK_TURN_DURATION}ms` } as CSSProperties}
    >
      <div className="book-topbar">
        <div>
          <p className="eyebrow">{copy.label}</p>
          <p className="book-project-name">{project.name[locale]}</p>
        </div>
        <Link className="book-back" href="/projects">
          <ArrowLeft size={16} aria-hidden="true" />
          {t.backProjects}
        </Link>
      </div>
      <div
        className="project-book-stage"
        onPointerDownCapture={pointerDown}
        onPointerUpCapture={pointerUp}
        onPointerCancel={() => {
          pointer.current = null;
        }}
        onClickCapture={(event) => {
          if (event.timeStamp < suppressClickUntil.current) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        <div className="project-book-spread">
          <div className="book-base-page book-base-page-left">
            <BookPageContent
              page={left}
              number={view.start}
              project={project}
              locale={locale}
              interactive={!turn}
              onOpen={(index, element) => lightbox.current?.open(index, element)}
            />
          </div>
          {!single && right && (
            <div className="book-base-page book-base-page-right">
              <BookPageContent
                page={right}
                number={turn?.direction === 1 ? target.end : view.end}
                project={project}
                locale={locale}
                interactive={!turn}
                onOpen={(index, element) => lightbox.current?.open(index, element)}
              />
            </div>
          )}
          <div className="book-spine" aria-hidden="true" />
          {turn && front && rear && (
            <div
              key={turn.key}
              className={`book-turning-sheet book-turning-${turn.direction === 1 ? 'next' : 'previous'}`}
              aria-hidden="true"
              onAnimationEnd={(event) => {
                if (
                  event.target === event.currentTarget &&
                  event.animationName.startsWith('entimo-book-turn')
                )
                  finish();
              }}
            >
              <div className="book-sheet-face book-sheet-front">
                <BookPageContent
                  page={front}
                  number={turn.direction === 1 ? view.end : view.start}
                  project={project}
                  locale={locale}
                />
              </div>
              <div className="book-sheet-face book-sheet-back">
                <BookPageContent
                  page={rear}
                  number={turn.direction === 1 ? target.start : target.end}
                  project={project}
                  locale={locale}
                />
              </div>
            </div>
          )}
        </div>
        <div className="book-image-preload" aria-hidden="true">
          {adjacent.map((index) => (
            <Image
              key={project.images[index].id}
              src={project.images[index].src}
              alt=""
              fill
              sizes={imageSizes}
              loading="eager"
            />
          ))}
        </div>
      </div>
      <div className="book-navigation">
        <button
          className="book-page-control"
          disabled={view.previous === null || Boolean(turn)}
          onClick={() => move(-1)}
          aria-label={copy.previous}
        >
          <ArrowLeft size={18} />
          <span>{copy.previous}</span>
        </button>
        <div className="book-position" role="status" aria-live="polite" aria-atomic="true">
          <strong>
            {copy.page} {view.start}
            {view.end !== view.start ? `–${view.end}` : ''} / {view.total}
          </strong>
          <span>
            {copy.photo} {photoRange} / {project.images.length}
          </span>
        </div>
        <button
          className="book-page-control"
          disabled={view.next === null || Boolean(turn)}
          onClick={() => move(1)}
          aria-label={copy.next}
        >
          <span>{copy.next}</span>
          <ArrowRight size={18} />
        </button>
      </div>
      <p className="book-instructions" id={instructionsId}>
        {copy.instructions}
      </p>
      <ProjectLightbox
        ref={lightbox}
        images={project.images}
        locale={locale}
        name={project.name[locale]}
        loop={false}
      />
    </section>
  );
}
