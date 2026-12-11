import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { unzipSync } from 'fflate';

const root = path.resolve('public');
const sources = [
  { id: 'Wood050', folder: 'wood/oak' },
  { id: 'Wood051', folder: 'wood/walnut' },
  { id: 'Marble012', folder: 'stone/marble' },
  { id: 'Marble004', folder: 'stone/limestone' },
];
const manifest = {
  license: 'CC0-1.0',
  note: 'Independent demonstration finishes; not ENTIMO inventory or verified wood species.',
  assets: [],
};

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(90000) });
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

for (const source of sources) {
  const archiveUrl = `https://ambientcg.com/get?file=${source.id}_4K-JPG.zip`;
  const cache = path.resolve('artifacts/pbr-source', `${source.id}.zip`);
  await fs.mkdir(path.dirname(cache), { recursive: true });
  let archive;
  try {
    archive = await fs.readFile(cache);
  } catch {
    archive = await download(archiveUrl);
    await fs.writeFile(cache, archive);
  }
  const files = unzipSync(archive);
  const folder = path.join(root, 'textures/pbr', source.folder);
  await fs.mkdir(folder, { recursive: true });
  const find = (suffix) => {
    const key = Object.keys(files).find((key) => key.endsWith(`_${suffix}.jpg`));
    return key ? Buffer.from(files[key]) : null;
  };
  const color = find('Color');
  const normal = find('NormalGL');
  const roughness = find('Roughness');
  if (!color || !normal || !roughness) throw new Error(`Incomplete maps: ${source.id}`);
  const rough = await sharp(roughness).resize(2048, 2048).greyscale().raw().toBuffer();
  const originalAO = find('AmbientOcclusion');
  const ao = originalAO
    ? await sharp(originalAO).resize(2048, 2048).greyscale().raw().toBuffer()
    : null;
  const packed = Buffer.alloc(2048 * 2048 * 3);
  for (let i = 0; i < 2048 * 2048; i++) {
    packed[i * 3] = ao ? ao[i] : 255;
    packed[i * 3 + 1] = rough[i];
    packed[i * 3 + 2] = 0;
  }
  const arm = await sharp(packed, { raw: { width: 2048, height: 2048, channels: 3 } })
    .png()
    .toBuffer();
  for (const [kind, input] of [
    ['color', color],
    ['normal', normal],
    ['arm', arm],
  ]) {
    await sharp(input)
      .resize(kind === 'color' ? 4096 : 2048)
      .webp({ quality: kind === 'normal' ? 82 : kind === 'arm' ? 80 : 84, effort: 5 })
      .toFile(path.join(folder, `${kind}.webp`));
    await sharp(input)
      .resize(kind === 'color' ? 2048 : 1024)
      .webp({ quality: kind === 'normal' ? 80 : 82 })
      .toFile(path.join(folder, `${kind}-mobile.webp`));
    if (kind === 'color') {
      await sharp(input)
        .resize(512)
        .webp({ quality: 88 })
        .toFile(path.join(folder, 'preview.webp'));
      // Reuse the new reference swatch anywhere the previous demo was shown.
      await sharp(input)
        .resize(768)
        .webp({ quality: 89 })
        .toFile(path.join(root, 'textures', `${source.folder}.webp`));
    }
    manifest.assets.push({
      asset: source.id,
      map: kind,
      source: archiveUrl,
      sha256: crypto.createHash('sha256').update(archive).digest('hex'),
      page: `https://ambientcg.com/a/${source.id}`,
    });
  }
  console.log(`PBR maps ready: ${source.folder}`);
}

// Subtle orange-peel / brushed micro-surface maps for board finishes and hardware.
const folder = path.join(root, 'textures/pbr/micro');
await fs.mkdir(folder, { recursive: true });
const size = 1024;
const normal = Buffer.alloc(size * size * 3);
const arm = Buffer.alloc(size * size * 3);
let seed = 7981;
const random = () => {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
};
for (let i = 0; i < size * size; i++) {
  normal[i * 3] = 128 + (random() - 0.5) * 15;
  normal[i * 3 + 1] = 128 + (random() - 0.5) * 15;
  normal[i * 3 + 2] = 255;
  arm[i * 3] = 255;
  arm[i * 3 + 1] = 225 + random() * 25;
  arm[i * 3 + 2] = 0;
}
await sharp(normal, { raw: { width: size, height: size, channels: 3 } })
  .webp({ quality: 86 })
  .toFile(path.join(folder, 'normal.webp'));
await sharp(arm, { raw: { width: size, height: size, channels: 3 } })
  .webp({ quality: 92 })
  .toFile(path.join(folder, 'arm.webp'));
const envFiles = await (await fetch('https://api.polyhaven.com/files/studio_small_09')).json();
await fs.mkdir(path.join(root, 'environments'), { recursive: true });
const environment = envFiles.hdri['1k'].hdr;
await fs.writeFile(path.join(root, 'environments/studio.hdr'), await download(environment.url));
manifest.assets.push({
  asset: 'studio_small_09',
  source: environment.url,
  page: 'https://polyhaven.com/a/studio_small_09',
});
await fs.writeFile(path.join(root, 'textures/pbr/SOURCES.json'), JSON.stringify(manifest, null, 2));
await fs.writeFile(
  path.join(root, 'textures/pbr/LICENSE.txt'),
  'ambientCG PBR material photographs and maps: CC0 1.0 Universal.\nhttps://docs.ambientcg.com/license/\nPoly Haven studio HDRI: CC0 1.0 Universal.\nhttps://polyhaven.com/license\nhttps://creativecommons.org/publicdomain/zero/1.0/\nMicro-surface maps: generated for the ENTIMO demonstration website.\nThese assets do not establish ENTIMO material availability or verified wood species.\n',
);
console.log('Local HDR studio and material provenance are ready.');
