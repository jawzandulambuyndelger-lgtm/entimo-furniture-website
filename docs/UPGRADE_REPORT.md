# ENTIMO website upgrade delivery report

## 1. Improvements

The existing application has been upgraded in place. The warm editorial design now uses the original ENTIMO logo, actual project photography, richer category and project grids, company highlights, and the supplied company, manufacturing, supplier, and contact information in Mongolian and English.

## 2. Existing features preserved

All eight main page types, `/mn` and `/en`, seven original demonstration product slugs, the design palette, Noto Serif/Manrope, shared layouts, transparent/solid navigation, responsive menu, reduced-motion behavior, product/material filters, working GLB viewer, camera/interior controls, screenshots, configuration links, and the single inquiry form remain. No scaffold, dependency set, authentication, payment system, shopping cart, admin, or database has been introduced.

## 3. New functionality

- Six localized project detail pages with full galleries, keyboard/touch controls, native modal lightboxes, focus restoration, related projects, and project metadata.
- Twelve completed-project furniture references with their own detail pages, original photographs, related projects, and quotation context. These references have no invented dimensions, standard SKU status, or official model association.
- Separate demonstration catalog, component-aware 3D controls, independent drawer finishes, and compatibility with earlier six-component configuration links/submissions.
- Trusted product ID/name normalization in inquiry validation and exports; quotation links prefill the category. Selected materials, handles, optional screenshots, and uploaded reference images remain supported.
- Original logo in shared navigation/footer/favicon/social preview; both phone numbers, Instagram, editable hours, and an address-search map loaded on request.
- Localized metadata, project/product Open Graph previews, company/project structured data, and an expanded bilingual sitemap.

## 4. Project photographs

| Project | Published photographs |
| --- | ---: |
| Garden City | 11 |
| Condo Villa / Casa Da Vinci 127 m² | 6 |
| Condo Villa / Casa Da Vinci 260 m², provisional area | 12 |
| Mandala Garden | 12 |
| NCD River Plaza | 1 |
| Vega City | 13 |
| Total | 55 |

All 62 original JPEGs (logo plus 61 photographs) and the original ZIP are retained under `assets/originals`. The six untagged Casa Da Vinci photos remain unassigned by the client's explicit instruction and are excluded from public galleries. The two area-labeled Casa executions remain separate under Condo Villa. Source paths, checksums, dimensions, and optimized WebP derivatives are inventoried in [ASSET_INVENTORY.md](ASSET_INVENTORY.md) and `src/data/projects/assets.json`.

## 5. 3D configurator status

The configurator renders actual interactive GLB geometry. Seven detailed Blender demonstrations have editable source projects, Draco-compressed exports (approximately 164–473 KB each), UV-mapped PBR materials, 4K wood/stone color maps and smaller mobile maps, HDR reflections, ambient occlusion, soft shadows, and studio lighting. Cabinet-front shadow artifacts found during visual review were corrected.

Users can rotate, zoom, reset, inspect opening doors/drawers, change individual mapped components, download a configuration or preview, and attach selections to an inquiry. The camera control explicitly saves an optional inquiry preview, keeping quote navigation immediate. Only present components get controls. Kitchen, bedroom, and entrance demonstrations have independently mapped drawers. Official models can use the existing loader and configuration contract; see [MODEL_PIPELINE.md](MODEL_PIPELINE.md).

These are clearly labeled independent demonstrations. They are not official ENTIMO products or replicas of the photographed executions. Product-accurate models still require approved drawings, hardware/construction details, material samples, and official model approval. Catalog posters were captured from the real viewer; they do not replace interactive 3D.

## 6. Missing official assets

- Higher-resolution/vector original logo; supplied logo source is 200 × 200 JPEG.
- Factory, machinery, and showroom-location photographs.
- Verified supplier swatch scans/photos, material codes, colors, suitability, and current availability.
- Approved standardized product specifications, dimensions, ready-made/institutional catalog references, and official product-specific GLBs.
- Confirmed precise showroom entrance/map pin; the current map is explicitly an address search.

## 7. Missing delivery credentials

Live inquiries require `RESEND_API_KEY`, a verified `INQUIRY_FROM_EMAIL`, approved `INQUIRY_TO_EMAIL`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. Optional Turnstile keys must be set as a pair. No secrets are stored in source.

The form remains visibly in demo mode without complete settings. Demo inquiries download locally with `sent: false`; the server never reports fake success. No real email delivery has been tested or claimed.

## 8. Testing

- ESLint: passed.
- TypeScript: passed.
- Unit/provenance/security/model checks: 11 passed, including all seven Khronos glTF validations, original checksums, gallery separation, and unassigned-photo exclusion.
- Browser verification: **16 passed** across desktop and mobile in the final production-server run. The suite covers both locales, all product/project routes, navigation, filtering, lightboxes, real rendered material changes, all seven models, camera controls, language preservation, explicit preview saving/attachment, inquiry handoff, uploads/exports, and API validation/demo responses. The quote-navigation delay discovered during verification was fixed and its complete flow passed in both viewport profiles.
- Visual review: desktop/mobile hero, category grids, portfolio, materials, contact, and actual 3D captures. Map activation was checked. Mobile automation uses Chromium with an iPhone 13 viewport; it is not a physical Safari-device test.

## 9. Production build and deployment

`npm run build` passed, including optimized compilation, TypeScript, and generation of 71 static build entries. The application is prepared for Vercel's Next.js preset. The default canonical domain is `https://entimo.furniture`; public contact/hour overrides and server delivery settings are documented in `.env.example`.

No public deployment, DNS change, or live email send was performed. Deployment/account configuration and the remaining content confirmations are launch work.

Verified local preview: `http://localhost:3247/mn` and `http://localhost:3247/en`. A separate port keeps this preview independent from other projects running on this computer.

## 10. Company confirmations

Resolve the duplex **260/270 m²** discrepancy before final publication; 260 m² remains provisional and visibly flagged. Keep the six untagged Casa images unassigned until the company identifies them. Confirm current material ranges, catalog categories/specifications, exact showroom destination, hours, and bilingual/publication wording.

Invescore (supplied maximum 24 months), Storepay, and Simple remain draft data with publication disabled. Current terms must be confirmed before a financing section is enabled. No interest rates, eligibility, or limits were invented.

See [CONTENT_HANDOFF.md](CONTENT_HANDOFF.md) for the full launch checklist and [UPGRADE_INVENTORY.md](UPGRADE_INVENTORY.md) for the preservation inventory.
