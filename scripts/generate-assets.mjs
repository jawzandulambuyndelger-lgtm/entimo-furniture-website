import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve('public');
const photoSources = [
  ['hero/interior', 'photo-1600210492486-724fe5c67fb0', 2200],
  ['products/kitchen', 'photo-1556912172-45b7abe8b7e1', 1400],
  ['products/wardrobe', 'photo-1595428774223-ef52624120d2', 1400],
  ['products/bedroom', 'photo-1616486029423-aaa4789e8c9a', 1400],
  ['products/bathroom', 'photo-1620626011761-996317b8d101', 1200],
  ['products/living', 'photo-1616486338812-3dadae4b4ace', 1400],
  ['products/custom', 'photo-1600607687939-ce8a6c25118c', 1200],
  ['materials/detail', 'photo-1533090481720-856c6e3c1fdc', 1200],
];

for (const [file, id, width] of photoSources) {
  const output = path.join(root, 'images', `${file}.webp`);
  await fs.mkdir(path.dirname(output), { recursive: true });
  try {
    await fs.access(output);
    if (!process.argv.includes('--refresh-photos')) continue;
  } catch {}
  const response = await fetch(
    `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`,
  );
  if (!response.ok) throw new Error(`Image ${file}: ${response.status}`);
  await sharp(Buffer.from(await response.arrayBuffer()))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(output);
  console.log(`Reference image: ${file}`);
}

let approvedPhotosExist = false;
try {
  await fs.access('src/data/projects/assets.json');
  approvedPhotosExist = true;
} catch {}
if (!approvedPhotosExist)
  await sharp(path.join(root, 'images/hero/interior.webp'))
    .resize(1200, 630, { fit: 'cover' })
    .composite([
      {
        input: Buffer.from(
          '<svg width="1200" height="630"><rect width="1200" height="630" fill="#292824" opacity=".45"/><text x="80" y="340" font-family="Arial,sans-serif" font-size="100" letter-spacing="18" fill="#F4F1EB">ENTIMO</text></svg>',
        ),
      },
    ])
    .jpeg({ quality: 85 })
    .toFile(path.join(root, 'images/og.jpg'));

// Small, deterministic procedural textures. These are illustrative demo assets.
let seed = 41;
const random = () => {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
};
const textures = [
  ['wood/oak', [190, 156, 112], 'wood'],
  ['wood/walnut', [108, 76, 52], 'wood'],
  ['stone/limestone', [213, 203, 181], 'stone'],
  ['stone/marble', [232, 227, 216], 'marble'],
  ['solid/ivory', [233, 226, 213], 'solid'],
  ['matte/taupe', [149, 129, 109], 'solid'],
  ['matte/sage', [124, 130, 112], 'solid'],
  ['solid/charcoal', [54, 54, 50], 'solid'],
  ['glossy/porcelain', [241, 239, 234], 'solid'],
  ['solid/bronze', [170, 140, 89], 'metal'],
  ['solid/black', [41, 40, 36], 'metal'],
];
for (const [file, color, kind] of textures) {
  if (['wood', 'stone', 'marble'].includes(kind)) continue;
  const size = 512;
  const pixels = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let variation = (random() - 0.5) * 5;
      if (kind === 'wood')
        variation +=
          Math.sin(x * 0.11 + Math.sin(y * 0.013) * 1.4) * 9 +
          Math.sin(x * 0.48 + Math.sin(y * 0.008) * 2) * 4;
      if (kind === 'stone') variation += Math.sin(x * 0.06) * Math.sin(y * 0.07) * 5;
      if (kind === 'marble')
        variation -=
          Math.pow(Math.max(0, Math.sin(x * 0.03 + y * 0.013 + Math.sin(y * 0.025) * 2)), 22) * 36;
      if (kind === 'metal') variation += Math.sin(y * 2) * 5;
      for (let c = 0; c < 3; c++)
        pixels[(y * size + x) * 3 + c] = Math.max(0, Math.min(255, color[c] + variation));
    }
  const output = path.join(root, 'textures', `${file}.webp`);
  await fs.mkdir(path.dirname(output), { recursive: true });
  await sharp(pixels, { raw: { width: size, height: size, channels: 3 } })
    .webp({ quality: 85 })
    .toFile(output);
}

await fs.mkdir(path.join(root, 'fonts'), { recursive: true });
const fontCss = await (
  await fetch(
    'https://fonts.googleapis.com/css2?family=Manrope:wght@400..700&family=Noto+Serif:wght@400..600&display=swap',
    {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    },
  )
).text();
const blocks = [...fontCss.matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face\s*\{[^}]+\})/g)];
let localCss = '';
for (const [, subset, block] of blocks) {
  if (!['latin', 'cyrillic', 'cyrillic-ext'].includes(subset)) continue;
  const family = /font-family: '([^']+)'/.exec(block)?.[1];
  const url = /url\((https:[^)]+)\)/.exec(block)?.[1];
  if (!family || !url) continue;
  const file = `${family.toLowerCase().replaceAll(' ', '-')}-${subset}.woff2`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Font ${family}: ${response.status}`);
  await fs.writeFile(path.join(root, 'fonts', file), Buffer.from(await response.arrayBuffer()));
  localCss += `/* ${subset} */\n${block.replace(url, `/fonts/${file}`)}\n`;
}
await fs.writeFile(path.join(root, 'fonts/fonts.css'), localCss);
if (!localCss) throw new Error('No local font subsets were downloaded.');
for (const family of ['manrope', 'notoserif']) {
  const license = await fetch(
    `https://raw.githubusercontent.com/google/fonts/main/ofl/${family}/OFL.txt`,
  );
  if (!license.ok) throw new Error(`Missing ${family} font license`);
  await fs.writeFile(path.join(root, 'fonts', `LICENSE-${family}.txt`), await license.text());
}
await fs.mkdir(path.join(root, 'draco'), { recursive: true });
for (const file of ['draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js']) {
  await fs.copyFile(
    path.resolve('node_modules/three/examples/jsm/libs/draco/gltf', file),
    path.join(root, 'draco', file),
  );
}
const dracoLicense = await fetch('https://raw.githubusercontent.com/google/draco/main/LICENSE');
if (!dracoLicense.ok) throw new Error('Missing Draco license');
await fs.writeFile(path.join(root, 'draco/LICENSE.txt'), await dracoLicense.text());

await fs.mkdir(path.join(root, 'brand'), { recursive: true });
// Preserve the supplied generic application icon; do not invent a company logo.
await fs.copyFile('assets/icon.svg', path.join(root, 'brand/app-icon.svg'));
await fs.writeFile(
  path.join(root, 'images/SOURCES.md'),
  '# Photography sources\n\nOfficial project photos under projects/ come from the client-supplied entimo photo.zip. Exact associations and checksums are recorded in src/data/projects/assets.json. Demo posters are captures of actual Blender GLBs.\n\n## Preserved historical references\n\nThe following legacy files are Unsplash references, not ENTIMO products or projects.\n\n' +
    photoSources
      .map(([file, id]) => `- ${file}.webp: https://images.unsplash.com/${id}`)
      .join('\n') +
    '\n\nGLBs are Blender-created demonstrations. PBR texture/HDR sources and licenses are recorded in public/textures/pbr/SOURCES.json.\n',
);
console.log(
  'Reference photos, local fonts, and solid swatches are ready. Use generate:pbr and generate:3d for the Blender assets.',
);
