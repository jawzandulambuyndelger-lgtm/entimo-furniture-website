# Furniture model pipeline

All bundled GLBs are independent Blender-built demonstrations, not ENTIMO products or verified dimensions. The seven models have approximately 11,000–31,000 triangles, separate manufactured parts, and Draco-compressed exports around 160–475 KB. Exact geometry counts, source paths, nominal bounds, and file sizes are recorded in `public/models/manifest.json`.

Native editable projects are in `assets/blender/`. They contain eased board edges, recessed fronts, drawer boxes/runners, shaped pulls, hinge illustrations, finished backs, ribbed side panels, shelving, and a shaped ceramic basin/faucet in the vanity example. These are generic design studies; none of their construction details or dimensions is an ENTIMO specification.

The initial homepage does not fetch models. Its poster is captured from the actual demonstration GLB; opening the preview mounts the real interactive viewer. The configurator always renders GLB geometry; photographs and static renders are never substituted for its canvas.

## Add an approved product

1. Add approved bilingual product information and photographs to `src/data/products/index.ts`. Use a new ID and slug. Set the demo flag to false only after approval. Completed project references have no model association by default; set `configurationId` only when the matching official model is approved.
2. Export the GLB to `public/models/<category>/<product-id>.glb`.
3. Add a configuration in `src/data/product-configurations/index.ts`. Current sample entries are derived from `demoProducts` only, never from real project furniture. An official configuration should have its own explicit model path and approved material allowlist.
4. Set `modelPath`, `displayName`, `category`, `isDemo`, `meshMapping`, `availableMaterials`, `defaultConfiguration`, and `camera`. Mesh mappings accept an exact name and names with an underscore suffix (for example `cabinet_door_02`). A component can map to multiple prefixes.
5. Add approved materials and optimized textures in `src/data/materials/index.ts`. Color, texture, roughness, and metalness drive actual PBR materials. Keep sample and official availability distinct in the data and displayed labels.
6. Confirm camera framing, material changes, image licensing, mobile interaction, and inquiry details. Publish real dimensions only after verification.

`Product3DViewer.tsx` loads the configured GLB using `useGLTF`, clones meshes/materials, retains unmapped original materials, and updates mapped materials without reloading geometry. `ProductConfigurator.tsx` supplies the product selector, independent material controls, swatches, camera actions, screenshot download, configuration download, and quote handoff.

## Blender conventions

- Model in meters. The floor is Y=0 after glTF export, with the product centered around the origin. Blender's Z-up scene is converted by its glTF exporter.
- Apply transforms. Put the visible front along positive Z in the exported model.
- Separate `cabinet_body`, `cabinet_door`, `drawer_front`, `countertop`, `handle`, `shelf`, and `decorative_panel` meshes. Repeated parts may use `_01` and similar suffixes. Export names, UVs, normals, and PBR materials. Map only components actually present: the kitchen, bedroom, and entrance demos have separate drawers; bedroom and entrance have no door meshes. The exporter records present components in the model manifest and the UI filters its tabs accordingly.
- Keep UV density and wood-grain direction consistent. Separate material regions rather than baking all finishes into one atlas.
- Use efficient geometry and baked details. Aim for under 50k triangles on mobile, preferably much less; this is a project budget, not an ENTIMO specification.
- Use separate sRGB base-color and linear OpenGL normal / packed AO-roughness-metalness maps. The demonstrations use 4K base-color and 2K normal/ARM maps on desktop, with 2K/1K mobile alternatives. Keep wood grain aligned to each physical board and preserve UV scale when swapping finishes.
- The example renderer uses physical materials with clearcoat, micro-surface detail for board finishes, a local HDR studio environment, soft PCSS and contact shadows, depth-aware ambient occlusion, and AgX tone mapping. Mobile uses smaller texture and rendering budgets. This is an interactive raster renderer, not an offline path tracer; a Cycles render and a browser frame will not be pixel-identical.
- Draco-compressed geometry uses the locally hosted decoder in `public/draco`. Export normals, tangents, and UVs, and apply bevel/weighted-normal/triangulation modifiers before export.
- Check the Khronos glTF Validator before adding assets. Keep original Blender files outside `public`.

## Inspectable fronts

Door and drawer assemblies are parented to named empty objects with glTF extras. `articulation: "hinge"` uses `openAngle` around glTF's vertical Y axis. `articulation: "drawer"` uses `openDistance` along positive local Z. The viewer animates these pivots when the visitor selects **Inspect the interior**, while retaining individual component material controls. Reduced-motion mode changes the pose immediately. These generic motion distances do not certify actual fittings.

## Configuration and inquiries

The URL stores the product ID and every selected material ID. Switching languages preserves the path and query. Old six-component links and submissions inherit drawer-front finishes from the original door selection. New links store doors and drawers independently. The server validates choices against allowlists and derives model path/demo status from trusted data. Only mapped components appear in inquiry summaries and emails.

The quote link passes the full configuration to contact immediately. The existing camera control explicitly saves a preview and, when small enough, stores a temporary copy in session storage for the inquiry. This avoids blocking navigation with GPU screenshot readback. A preview is offered only when its saved configuration matches; customers can opt out. On delivery, the server includes product ID, localized model name, model path, each mapped component's material/color/finish, and the sample disclaimer. Screenshots are optional and re-encoded before attachment.

## Regeneration

```sh
npm run generate:pbr
npm run generate:3d
```

`generate:pbr` downloads the CC0 ambientCG texture archives and Poly Haven HDRI, creates optimized desktop/mobile maps and swatches, and writes license/source/checksum records to `public/textures/pbr/`. Download caches are kept under the ignored `artifacts` directory.

`generate:3d` runs `scripts/blender/build_furniture.py` using Blender 4.5+. Set `BLENDER_BIN` when Blender is not at a detected standard path. It saves the editable projects, exports GLBs with named meshes/materials and articulation metadata, and updates the manifest. `-- --category kitchen` rebuilds one category. The optional `--render` flag creates an offline Cycles QA render and can take substantially longer; no render is used in place of interactive geometry.

`npm run generate:assets` manages reference photography, fonts, solid-color swatches, and the original app icon. It no longer creates box models or overwrites the PBR wood/stone maps. Existing reference photos are retained unless `-- --refresh-photos` is added. Keep approved replacements at separate paths so a demonstration generator cannot overwrite them.
