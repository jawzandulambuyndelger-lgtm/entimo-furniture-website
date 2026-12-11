# Project photo-book interaction

This upgrade changes only the interaction of the existing project list and project gallery. Existing page sections, routes, metadata, navigation, typography, palette, project facts, and source photographs remain. No dependencies or routes were added.

## Behavior

- The six cards on `/mn/projects` and `/en/projects` retain their existing layout and real links. Primary clicks on a card, its title, or View Project gently lift the card and open its cover over 780 ms. Modified clicks retain normal browser behavior. Other uses of ProjectCard retain their existing interaction.
- Navigation uses the existing `/[locale]/projects/[slug]` route and focuses the existing gallery's new photo-book reader. Direct URLs still render the complete existing detail page. Book page turns do not add history entries. The reader's Back link returns to the project list; browser Back/Forward retain native route behavior.
- Desktop/tablet show two pages. The opening spread combines the first photograph with the supplied project information; later spreads show photographs, with a closing text page where needed. Mobile shows one photograph per page. Page counts and photograph counts are displayed separately.
- Next/Previous, Arrow Left/Right, and horizontal touch/pen swipes turn the pages. Vertical movement remains scrolling. End controls disable rather than wrapping. A single sheet turns at a time; rapid input cannot skip a spread.
- CSS perspective, a spine, front/back faces, page edges, soft lighting, and transform-origin create the turn. Only transform and subtle lighting opacity animate. Reduced-motion preferences skip the card/page animations and update immediately; an in-progress turn also settles when the preference or layout changes.
- Images use next/image with contain sizing. Only neighboring spreads preload. Selecting an image opens the existing native-dialog lightbox; focus returns to the trigger. Product galleries reuse that lightbox and keep their original grid behavior.

## Source and scope

- `src/components/projects/ProjectBookEntry.tsx`: list-card cover and navigation handoff.
- `src/components/projects/ProjectBookViewer.tsx`: reader, responsive layout, swipe/keyboard controls, and image zoom.
- `src/components/projects/ProjectLightbox.tsx`: shared existing fullscreen photo interaction.
- `src/lib/project-book.ts`: bounded pagination and the shared turn duration.
- `src/data/projects/book-copy.ts`: Mongolian/English reader labels.

The original `src/data/projects/index.ts` remains the source of every photo and fact. The two Casa Da Vinci executions stay separate. The six unassigned photographs remain unpublished.

## Verification

- All 14 unit tests passed, including traversal of every project photo exactly once, mobile/desktop layout mapping, end boundaries, and source-photo provenance.
- Shared-browser checks covered desktop 1280 × 800, tablet portrait 820 × 1180, tablet landscape 1024 × 768, and mobile 390 × 844. No horizontal overflow was found.
- All six desktop albums were traversed to the end: 55 unique photographs with correct project associations. All 13 Vega City photographs were also traversed by simulated touch swipes on mobile; vertical gestures did not turn pages or accidentally open a photograph.
- Keyboard navigation, rapid-input locking, last-page disabling, image zoom, card entry, list return, and native browser Back/Forward were checked. Single-photo River Plaza disabled both direction controls. Mongolian and English reader labels were checked.
- After repeated preview-tool click timeouts, final production checks used Playwright. Nine book/project browser checks passed across desktop and mobile, with the touch-only case intentionally skipped on desktop. They include native card/CTA clicks, page flips, history, responsive layouts down to 320 × 568, image zoom, focus restoration, language switching, and browser reduced-motion emulation. Native mobile touch events also passed using Chromium's input protocol; vertical gestures remained scrolling. The host operating-system preference was not changed and no physical mobile device was used.
- Two additional desktop/mobile regression checks passed for the existing product image gallery, including opening, next-image looping, Escape, and focus restoration. The scoped browser verification therefore passed 11 checks in total.
- ESLint, TypeScript, and the production build passed. Existing project browser-test selectors were updated for the reader, and new focused browser coverage is in `tests/browser/project-book.spec.ts`. The full unrelated 3D/inquiry browser suite was not rerun for this scoped change.
- The installed Next.js App Router guides for Link, useRouter, and Server/Client Components were reviewed after the project's managed AGENTS.md instructions were supplied. No dependency upgrade or further application change was needed.
