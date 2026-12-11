export const BOOK_TURN_DURATION = 780;
export const BOOK_ENTRY_KEY = 'entimo-project-book-entry';
export const BOOK_SINGLE_PAGE_QUERY = '(max-width: 760px)';

export type BookPage = { kind: 'photo'; imageIndex: number } | { kind: 'intro' | 'closing' };

export function getBookView(imageIndex: number, imageCount: number, singlePage: boolean) {
  const pages: BookPage[] = Array.from({ length: imageCount }, (_, index) => ({
    kind: 'photo',
    imageIndex: index,
  }));
  if (!singlePage && imageCount) {
    pages.splice(1, 0, { kind: 'intro' });
    if (pages.length % 2) pages.push({ kind: 'closing' });
  }
  const selected = Math.max(0, Math.min(imageIndex, imageCount - 1));
  const slot = pages.findIndex((page) => page.kind === 'photo' && page.imageIndex === selected);
  const size = singlePage ? 1 : 2;
  const start = Math.max(0, Math.floor(slot / size) * size);
  const visible = pages.slice(start, start + size);
  const photoAt = (index: number) => {
    const page = pages[index];
    return page?.kind === 'photo' ? page.imageIndex : null;
  };
  return {
    pages: visible,
    start: imageCount ? start + 1 : 0,
    end: Math.min(start + size, pages.length),
    total: pages.length,
    photos: visible.flatMap((page) => (page.kind === 'photo' ? [page.imageIndex] : [])),
    previous: start > 0 ? photoAt(start - size) : null,
    next: photoAt(start + size),
  };
}
