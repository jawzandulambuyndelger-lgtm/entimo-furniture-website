'use client';

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useRouter } from '@/lib/i18n/navigation';
import { BOOK_ENTRY_KEY, BOOK_TURN_DURATION } from '@/lib/project-book';

export function ProjectBookEntry({
  id,
  name,
  children,
}: {
  id: string;
  name: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  const openingRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const href = `/projects/${id}`;

  useEffect(() => {
    const reset = () => {
      setOpening(false);
      openingRef.current = false;
    };
    window.addEventListener('pageshow', reset);
    return () => {
      window.removeEventListener('pageshow', reset);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function open(event: MouseEvent<HTMLElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const target = event.target as HTMLElement;
    if (target.closest('button,input,select,textarea') || window.getSelection()?.toString()) return;
    event.preventDefault();
    event.stopPropagation();
    if (openingRef.current) return;
    openingRef.current = true;
    router.prefetch(href);
    const navigate = () => {
      try {
        sessionStorage.setItem(
          BOOK_ENTRY_KEY,
          JSON.stringify({ id, from: window.location.pathname, created: Date.now() }),
        );
      } catch {
        /* Navigation also works when session storage is unavailable. */
      }
      // Hold the open cover until the detail route is ready.
      router.push(href);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate();
      return;
    }
    setOpening(true);
    timer.current = setTimeout(navigate, BOOK_TURN_DURATION);
  }

  return (
    <article
      className={`project-card book-project-card ${opening ? 'is-book-opening' : ''}`}
      data-project={id}
      aria-busy={opening}
      onClickCapture={open}
      onPointerEnter={() => router.prefetch(href)}
    >
      <span className="book-card-paper" aria-hidden="true">
        <span>{name}</span>
      </span>
      {children}
    </article>
  );
}
