# ENTIMO content and launch handoff

The December 2026 upgrade uses the supplied `entimo photo.zip` and the company facts in the master brief. The original logo now appears in the header, mobile navigation, footer, favicon, and social preview. The earlier generic application icon and reference files remain preserved, but they are not presented as ENTIMO work.

## Confirmed content integrated

- Entimo Line LLC identity, establishment on May 4, 2021, registration 6697488, official slogan, business activity, approximately 35 employees, 1,500 m² facility, 20,000 m² annual furniture capacity, ISO 9001 quality management, and MNCCI membership.
- The eight supplied service stages, from consultation to professional installation.
- Both phone numbers, email, bilingual showroom address, editable daily hours, Facebook, Instagram, and an address-search map. No unverified coordinates are published.
- Six project galleries containing 55 supplied photographs. Original watermarks, source bytes, project associations, and checksums are retained. See `ASSET_INVENTORY.md`.
- Twelve completed-project furniture references. They are project executions, not a standardized SKU catalog; no dimensions, stock, or material specifications have been inferred from photographs.
- Hansol, Semstone, Top Ceramic, ABC, KAV, and SCAP / Euro Mat supplier information. Demonstration finishes remain separate and have no invented supplier associations.

## Items requiring company confirmation

1. **Casa Da Vinci duplex area:** 260 m² is provisional. The project title/archive state 260 m², while one description says 270 m². A visible notice remains on the project page.
2. **Six untagged Casa Da Vinci photographs:** the client explicitly instructed us to keep them unassigned. They are preserved outside `public` and excluded from every published gallery.
3. **Official catalog:** approve product names, specifications, dimensions, standard categories, current options, and any ready-made or institutional references. These two categories currently show a confirmation state instead of fabricated products.
4. **Materials:** confirm current ranges, codes, colors, suitability, hardware models, and availability per proposal. Supplier swatch photographs/scans were not included.
5. **Production photography:** no factory, machinery, or showroom-location photographs were supplied. Manufacturing pages use captioned project-detail photography and explain the missing factory imagery.
6. **Logo source:** the original is a 200 × 200 JPEG. The display crop removes only empty black margins. A vector or larger source will improve larger displays and print use.
7. **Financing:** Invescore (up to 24 months), Storepay, and Simple are held in `src/data/financing.ts` with publication disabled. Confirm current terms before enabling them; no rates or eligibility claims have been published.
8. **Company review:** approve bilingual wording, image-use permissions, opening hours, precise showroom entrance/map destination, and privacy/retention wording before launch.

## 3D status

Seven Blender-built demonstrations are genuinely interactive and editable. They use independent body, door, drawer-front (where present), top, handle, shelf, and panel meshes; PBR surfaces; studio lighting; shadows; reflections; ambient occlusion; and Draco-compressed geometry. Camera controls, interior inspection, screenshots, downloads, and inquiry handoff work on the existing viewer.

These are independent design studies, not official ENTIMO products or replicas of the photographed projects. Approved drawings, construction details, hardware, samples, and official model files are required to produce product-accurate models. See `MODEL_PIPELINE.md` for replacing demonstrations with official GLBs without changing the viewer architecture.

## Inquiry delivery credentials

Live delivery requires `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, `INQUIRY_TO_EMAIL`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. The sender domain must be verified with Resend. Optional Turnstile keys must be set as a pair.

Without complete credentials the form explicitly stays in demo mode and downloads a JSON inquiry. The API returns an unavailable response; it never reports a message as sent. Demo exports include trusted product references, selected 3D materials, and optional local images. No real test emails have been sent.

## Sources and operations

Official photograph provenance is recorded in `src/data/projects/assets.json`. CC0 texture/HDR sources, licenses, and checksums are under `public/textures/pbr`. Demo catalog posters are captures of the actual interactive models, not AI images. Historical stock references are retained with their provenance under `public/images/SOURCES.md` and are not used in the official project portfolio.

Set `NEXT_PUBLIC_SITE_URL` to the final deployed HTTPS origin (default `https://entimo.furniture`). Optional public overrides, delivery variables, and editable hours are in `.env.example`. The site is prepared for Vercel; DNS, deployment, and live email delivery still require the account configuration.
