import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const root = path.resolve('assets/originals/entimo-photo/entimo photo');
const definitions = [
  { prefix: 'garden city', project: 'garden-city', folder: 'garden-city' },
  {
    prefix: 'casa da vinci 127',
    project: 'casa-da-vinci-127',
    folder: 'condo-villa/casa-da-vinci-127',
  },
  {
    prefix: 'condo villa 260',
    project: 'casa-da-vinci-260',
    folder: 'condo-villa/casa-da-vinci-260',
  },
  { prefix: 'mandala garden', project: 'mandala-garden', folder: 'mandala-garden' },
  { prefix: 'ncd river', project: 'river-plaza', folder: 'river-plaza' },
  { prefix: 'vega city', project: 'vega-city', folder: 'vega-city' },
];
const manifest = {
  archive: 'assets/originals/entimo-photo.zip',
  source: 'Client-supplied entimo photo.zip',
  logo: null,
  photos: [],
  unassigned: [],
};
const names = (await fs.readdir(root))
  .filter((name) => /\.jpg$/i.test(name))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const counters = {};
for (const name of names) {
  const buffer = await fs.readFile(path.join(root, name));
  const metadata = await sharp(buffer).metadata();
  const original = `assets/originals/entimo-photo/entimo photo/${name}`;
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  if (name.toLowerCase() === 'logo.jpg') {
    await fs.mkdir('public/brand', { recursive: true });
    await fs.writeFile('public/brand/entimo-logo-original.jpg', buffer);
    // Crop only empty dark margins. The original letterforms, colors, and proportions stay intact.
    const { data, info } = await sharp(buffer)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let minX = info.width,
      minY = info.height,
      maxX = 0,
      maxY = 0;
    for (let y = 0; y < info.height; y++)
      for (let x = 0; x < info.width; x++) {
        const offset = (y * info.width + x) * info.channels;
        if (Math.max(data[offset], data[offset + 1], data[offset + 2]) > 100) {
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
      }
    const left = Math.max(0, minX - 7),
      top = Math.max(0, minY - 7),
      width = Math.min(info.width - left, maxX - minX + 15),
      height = Math.min(info.height - top, maxY - minY + 15);
    await sharp(buffer)
      .extract({ left, top, width, height })
      .png()
      .toFile('public/brand/entimo-logo.png');
    manifest.logo = {
      original,
      sha256,
      width: metadata.width,
      height: metadata.height,
      display: '/brand/entimo-logo.png',
      displayWidth: width,
      displayHeight: height,
    };
    continue;
  }
  const group = definitions.find((item) => name.toLowerCase().startsWith(item.prefix));
  if (!group) {
    manifest.unassigned.push({
      original,
      sha256,
      reason:
        'Unqualified Casa Da Vinci files. Client instructed to keep unassigned until confirmed.',
    });
    continue;
  }
  const index = (counters[group.project] || 0) + 1;
  counters[group.project] = index;
  const id = `${group.project}-${String(index).padStart(2, '0')}`;
  const relative = `/images/projects/${group.folder}/${id}.webp`;
  await fs.mkdir(path.dirname(`public${relative}`), { recursive: true });
  const output = await sharp(buffer)
    .rotate()
    .resize({ width: 2048, withoutEnlargement: true })
    .webp({ quality: 89, effort: 5 })
    .toBuffer();
  await fs.writeFile(`public${relative}`, output);
  manifest.photos.push({
    id,
    project: group.project,
    src: relative,
    original,
    sha256,
    width: metadata.width,
    height: metadata.height,
    originalBytes: buffer.length,
    optimizedBytes: output.length,
  });
}
await fs.mkdir('src/data/projects', { recursive: true });
await fs.writeFile('src/data/projects/assets.json', JSON.stringify(manifest, null, 2));
await fs.mkdir('docs', { recursive: true });
await fs.writeFile(
  'docs/ASSET_INVENTORY.md',
  `# ENTIMO asset inventory\n\nOriginal archive: ${manifest.archive}. All original filenames and bytes are preserved outside public/.\n\n## Project associations\n\n${Object.entries(
    counters,
  )
    .map(([id, count]) => `- ${id}: ${count} photographs.`)
    .join(
      '\n',
    )}\n\nSix unqualified Casa Da Vinci photos remain unassigned by the client’s explicit instruction. They are preserved but never included in published project galleries.\n\nThe original logo is a 200 × 200 JPEG. A display PNG crops only empty background margins; a larger original/vector logo is still recommended. The original JPEG is preserved byte for byte. No factory, showroom-location, or supplier swatch photographs were included.\n\nThe Casa Da Vinci duplex is provisionally 260 m²; the conflicting 270 m² source description requires company confirmation before final publication. Project property areas never become furniture dimensions.\n\nEvery published image has an original-file path, SHA-256, project association, dimensions, and optimized-file size in src/data/projects/assets.json. Original watermarks are retained.\n`,
);
// Approved project photography replaces the old stock social preview, not the original source files.
const hero = manifest.photos.find(
  (photo) => photo.project === 'garden-city' && photo.id.endsWith('-02'),
);
const logoPreview = await sharp('public/brand/entimo-logo.png')
  .resize({ width: 265 })
  .png()
  .toBuffer();
await sharp(`public${hero.src}`)
  .resize(1200, 630, { fit: 'cover' })
  .composite([
    {
      input: Buffer.from(
        '<svg width="1200" height="630"><rect width="1200" height="630" fill="#292824" opacity=".25"/></svg>',
      ),
    },
    { input: logoPreview, left: 65, top: 65 },
  ])
  .jpeg({ quality: 90 })
  .toFile('public/images/og.jpg');
console.log(
  JSON.stringify(
    {
      projects: counters,
      publishedPhotos: manifest.photos.length,
      unassigned: manifest.unassigned.length,
      logo: manifest.logo.display,
    },
    null,
    2,
  ),
);
