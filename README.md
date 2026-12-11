# ENTIMO Furniture

A bilingual editorial furniture showcase built with Next.js App Router, TypeScript, Tailwind CSS, next-intl, Framer Motion, React Three Fiber, Three.js, and drei. No cart, checkout, authentication, admin, or product database.

## Run locally

Requires Node.js 22.12+ (tested with Node 26) and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The root redirects to `/mn`; `/en` provides the full English experience. Runtime assets are served locally. The supplied archive, originals, and official project photographs are preserved in this repository. Optional texture/font regeneration needs network access.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

Browser tests start the production server. They check both locales, desktop/mobile layouts, navigation, filtering, rendered material changes, preserved selections across language changes, configuration handoff, demo downloads, and API error handling. Build first. The default configuration is demo mode; tests do not send real messages.

## Pages

Both locales retain home, about, products, configurator, manufacturing, projects, materials, and contact. The catalog contains twelve real project-furniture references and seven clearly separated 3D demonstrations; the seven original product slugs remain working. Six project detail pages provide original image galleries and an accessible lightbox. Language switching preserves the route and configuration query. Metadata includes canonical URLs, language alternates, project/product Open Graph images, sitemap, robots, and company/project structured data using supplied facts.

## 3D foundation

Seven detailed Blender demonstrations support independent body, door, drawer-front (where present), top, hardware, shelf, and panel finishes. They include beveled edges, inset fronts, drawer interiors, generic fittings, fluted panels, and editable `.blend` sources. The viewer uses CC0 4K wood/stone PBR maps, mobile texture variants, physical clearcoat/roughness/normal materials, local HDR reflections, soft shadows, ambient occlusion, and AgX tone mapping. Doors and drawers can open for interior inspection. Rotation, zoom, smooth reset, configuration export, quote handoff, and composed screenshots remain interactive. Models load on the configurator or when the homepage preview is explicitly opened. See [the Blender/model guide](docs/MODEL_PIPELINE.md) for reproduction commands, provenance, and official model integration.

## Inquiry delivery

Set these server variables to enable delivery:

```dotenv
RESEND_API_KEY=...
INQUIRY_FROM_EMAIL=ENTIMO <inquiries@your-verified-domain>
INQUIRY_TO_EMAIL=your-approved-recipient
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

Use a verified Resend sender domain. Live delivery requires shared Upstash rate limiting (five requests per IP hash per fifteen minutes); the memory fallback is used only in demo mode. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` together to add Cloudflare Turnstile.

The endpoint enforces same-origin requests, bounds multipart data before parsing, validates input and configuration allowlists with Zod, checks a honeypot and elapsed time, and validates image signatures. Reference images are limited to 3 MB, the total request to 4 MB, and optional previews to 1 MB. Sharp re-encodes images and strips metadata. User text is sent as plain text with `replyTo`, rather than interpolated into HTML. Success is reported only after Resend accepts delivery; this does not guarantee inbox receipt. Failures have visible error states.

Without complete delivery credentials, contact displays demo mode and offers a JSON download. No submission is faked. There is no persistent inquiry database; delivered messages are retained by the configured email service according to the organization's account settings.

## Vercel deployment

1. Import the repository with Vercel's Next.js preset. Use Node.js 22 or newer and `npm run build`; no custom output directory is required.
2. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin. Add approved public contact variables from `.env.example`.
3. Add delivery credentials for live inquiries. Configure Turnstile hostnames for any domains where it is enabled. Public variables require a rebuild.
4. Deploy and verify both languages, canonical URLs, images, 3D, and a real test inquiry to the approved recipient.
5. Replace labeled reference/demo content with approved company assets before presenting the website as an official catalog.

## Content status

The uploaded original logo, 55 photographs across six projects, company information, service process, contacts, and supplier descriptions are integrated. Six untagged Casa Da Vinci photos remain unassigned by the client's instruction. The 260/270 m² discrepancy is visibly flagged. Factory/showroom photos, supplier swatches, official product specifications/models, a higher-resolution logo, and email credentials remain outstanding. Financing terms are prepared but unpublished. See [the content handoff](docs/CONTENT_HANDOFF.md), [asset inventory](docs/ASSET_INVENTORY.md), and [model guide](docs/MODEL_PIPELINE.md).

## Structure

```text
src/app/[locale]/                 Localized server-rendered pages
src/app/api/inquiry/              Validated email endpoint
src/components/                  Layout, catalog, materials, 3D, inquiry UI
src/data/                        Company facts, bilingual catalog, projects, materials/configurations
src/lib/                         Localization, SEO, inquiry protection, validation
public/images/projects/          55 original-project WebP derivatives
public/images/demos/             Posters captured from actual GLB scenes
public/models/<category>/        Demonstration GLBs
public/textures/                 PBR demonstration surface maps and provenance
public/fonts/                    Local Latin/Cyrillic font subsets
public/draco/                    Local optional glTF decoder
tests/                           Configuration/security tests and browser flows
docs/                            Official content and model integration guides
assets/originals/                Preserved ZIP and all original photographs
assets/blender/                  Editable demonstration model source projects
```
