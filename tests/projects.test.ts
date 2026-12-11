import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import test from 'node:test';
import assets from '../src/data/projects/assets.json';
import { projects, getProject } from '../src/data/projects';
import { projectProducts } from '../src/data/products';
import { getProductConfiguration } from '../src/data/product-configurations';

test('all supplied originals retain their checksums and six untagged Casa photos stay unpublished', () => {
  assert.equal(assets.photos.length, 55);
  assert.equal(assets.unassigned.length, 6);
  const published = new Set(
    projects.flatMap((project) => project.images.map((photo) => photo.src)),
  );
  assert.equal(published.size, 55);
  for (const entry of [assets.logo, ...assets.photos, ...assets.unassigned]) {
    assert.equal(
      createHash('sha256').update(readFileSync(entry.original)).digest('hex'),
      entry.sha256,
    );
  }
  for (const photo of assets.photos) assert.ok(published.has(photo.src));
  const unassignedOriginals = new Set(assets.unassigned.map((photo) => photo.original));
  assert.ok(assets.photos.every((photo) => !unassignedOriginals.has(photo.original)));
});

test('project galleries preserve associations and separate both Condo Villa executions', () => {
  const expected: Record<string, number> = {
    'garden-city': 11,
    'casa-da-vinci-127': 6,
    'casa-da-vinci-260': 12,
    'mandala-garden': 12,
    'river-plaza': 1,
    'vega-city': 13,
  };
  for (const project of projects) {
    assert.equal(project.images.length, expected[project.id]);
    for (const image of project.images) {
      assert.equal(assets.photos.find((photo) => photo.src === image.src)?.project, project.id);
      assert.ok(image.alt.mn && image.alt.en);
      assert.ok(existsSync(`public${image.src}`));
    }
    assert.ok(project.images.some((photo) => photo.id === project.cover.id));
  }
  assert.equal(getProject('casa-da-vinci-127')!.grouping, 'CONDO VILLA');
  assert.equal(getProject('casa-da-vinci-260')!.grouping, 'CONDO VILLA');
  assert.equal(getProject('casa-da-vinci-260')!.areaProvisional, true);
  assert.equal(getProject('casa-da-vinci-260')!.areaM2, 260);
});

test('completed project furniture never silently receives a demonstration model or fabricated dimensions', () => {
  for (const product of projectProducts) {
    assert.equal(product.isDemo, false);
    assert.equal(getProductConfiguration(product.id), undefined);
    assert.equal(product.configurationId, undefined);
    assert.equal(product.dimensions, undefined);
    const project = getProject(product.projectIds![0])!;
    assert.ok(product.gallery.every((src) => project.images.some((photo) => photo.src === src)));
  }
});
