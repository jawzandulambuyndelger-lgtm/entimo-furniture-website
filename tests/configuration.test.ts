import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';
import { products, demoProducts } from '../src/data/products';
import { materials } from '../src/data/materials';
import { componentKeys, productConfigurations } from '../src/data/product-configurations';
import { selectionFromSearch, selectionQuery } from '../src/lib/configuration';
import { configurationSchema, inquirySchema, detectImageType } from '../src/lib/validation/inquiry';
import { copy } from '../src/data/copy';
import { framedDistance } from '../src/lib/three/framing';
import manifest from '../public/models/manifest.json';
import validator from 'gltf-validator';

test('every sample product has a valid GLB with independent material meshes and valid geometry', () => {
  assert.equal(productConfigurations.length, demoProducts.length);
  for (const config of productConfigurations) {
    const file = readFileSync(`public${config.modelPath}`);
    assert.equal(file.readUInt32LE(0), 0x46546c67);
    assert.equal(file.readUInt32LE(8), file.length);
    const jsonLength = file.readUInt32LE(12);
    const gltf = JSON.parse(file.subarray(20, 20 + jsonLength).toString());
    const nodes = gltf.nodes as { name: string }[];
    for (const key of componentKeys) {
      if (!config.meshMapping[key]) continue;
      assert.ok(
        nodes.some((node) =>
          config.meshMapping[key]?.some(
            (name) => node.name === name || node.name.startsWith(`${name}_`),
          ),
        ),
        `${config.id}: missing ${key}`,
      );
      assert.ok(config.availableMaterials[key]?.includes(config.defaultConfiguration[key]));
    }
    for (const view of gltf.bufferViews)
      assert.ok(view.byteOffset + view.byteLength <= gltf.buffers[0].byteLength);
    for (const accessor of gltf.accessors) {
      const components = accessor.type === 'VEC3' ? 3 : accessor.type === 'VEC2' ? 2 : 1;
      const bytes = accessor.componentType === 5126 ? 4 : accessor.componentType === 5121 ? 1 : 2;
      if (accessor.bufferView !== undefined)
        assert.ok(
          accessor.count * components * bytes <= gltf.bufferViews[accessor.bufferView].byteLength,
        );
    }
    const report = manifest.find((entry) => entry.category === config.category)!;
    assert.ok(
      report.triangles > 10000,
      'Detailed Blender geometry must not regress to box primitives',
    );
    assert.ok(
      report.triangles < 50000,
      'Keep the interactive demonstration within its geometry budget',
    );
    assert.ok(report.meshCount >= 40);
    assert.ok(existsSync(report.source));
    assert.ok(gltf.extensionsUsed.includes('KHR_draco_mesh_compression'));
    assert.ok(
      nodes.some((node) => (node as { extras?: { articulation?: string } }).extras?.articulation),
    );
    assert.ok(
      gltf.meshes.every((mesh: { primitives: { attributes: Record<string, number> }[] }) =>
        mesh.primitives.every(
          (primitive) =>
            primitive.attributes.NORMAL !== undefined &&
            primitive.attributes.TEXCOORD_0 !== undefined,
        ),
      ),
    );
  }
});

test('all Blender exports pass Khronos glTF validation without errors', async () => {
  for (const config of productConfigurations) {
    const result = await validator.validateBytes(
      new Uint8Array(readFileSync(`public${config.modelPath}`)),
    );
    assert.equal(
      result.issues.numErrors,
      0,
      `${config.id}: ${JSON.stringify(result.issues.messages.filter((entry: { severity: number }) => entry.severity === 0))}`,
    );
  }
});

test('camera framing accommodates narrow touch screens and small furniture', () => {
  assert.ok(framedDistance([2.4, 1, 0.9], 0.7) > framedDistance([2.4, 1, 0.9], 1.6));
  assert.ok(framedDistance([0.66, 0.606, 0.525], 1) < framedDistance([2.1, 2.34, 0.65], 1));
});

test('URL selections round-trip all components and reject unsupported materials', () => {
  const selection = selectionFromSearch({
    product: 'demo-wardrobe',
    cabinet_door: 'sage-matte',
    handle: 'black-metal',
  });
  const roundTrip = selectionFromSearch(
    Object.fromEntries(new URLSearchParams(selectionQuery(selection))),
  );
  assert.deepEqual(roundTrip, selection);
  assert.equal(
    selectionFromSearch({ product: 'demo-kitchen', handle: 'marble' }).materials.handle,
    'bronze',
  );
  assert.equal(selectionFromSearch({ material: 'marble' }).materials.countertop, 'marble');
  assert.equal(selectionFromSearch({ material: 'bronze' }).materials.handle, 'bronze');
  assert.equal(selectionFromSearch({ product: '../../bad' }).productId, 'demo-kitchen');
});

test('submitted configurations cannot spoof product identity, availability, or official status', () => {
  const valid = selectionFromSearch({});
  assert.equal(configurationSchema.safeParse({ ...valid, productId: 'invented' }).success, false);
  assert.equal(
    configurationSchema.safeParse({ ...valid, materials: { ...valid.materials, handle: 'marble' } })
      .success,
    false,
  );
  const normalized = configurationSchema.parse({
    ...valid,
    isDemo: false,
    modelName: '/malicious.glb',
  });
  assert.equal(normalized.isDemo, true);
  assert.equal(normalized.modelName, '/models/kitchen/demo.glb');
  const oldMaterials = { ...valid.materials } as Partial<typeof valid.materials>;
  delete oldMaterials.drawer_front;
  assert.equal(
    configurationSchema.parse({ ...valid, materials: oldMaterials }).materials.drawer_front,
    valid.materials.cabinet_door,
  );
  const independent = selectionFromSearch({
    product: 'demo-kitchen',
    cabinet_door: 'sage-matte',
    drawer_front: 'charcoal',
  });
  assert.equal(independent.materials.cabinet_door, 'sage-matte');
  assert.equal(independent.materials.drawer_front, 'charcoal');
});

test('inquiries require valid contact details, a category, and a useful description', () => {
  const valid = {
    locale: 'mn',
    name: 'Бат Болд',
    phone: '+976 9911 2233',
    email: 'bat@example.com',
    category: 'kitchen',
    description: 'Please help plan furniture for my kitchen.',
  };
  assert.equal(inquirySchema.safeParse(valid).success, true);
  const reference = inquirySchema.parse({
    ...valid,
    productId: 'garden-city-kitchen',
    productName: 'Spoofed name',
  });
  assert.ok(reference.productName?.includes('GARDEN CITY'));
  assert.equal(inquirySchema.safeParse({ ...valid, productId: 'invented' }).success, false);
  for (const changes of [
    { name: '' },
    { phone: 'abc123456' },
    { email: 'invalid' },
    { description: 'short' },
    { category: 'fake' },
    { description: 'x'.repeat(5001) },
  ])
    assert.equal(inquirySchema.safeParse({ ...valid, ...changes }).success, false);
});

test('uploads use file signatures rather than filenames', () => {
  assert.equal(detectImageType(new Uint8Array([255, 216, 255, 1])), 'image/jpeg');
  assert.equal(detectImageType(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0])), 'image/png');
  assert.equal(detectImageType(new TextEncoder().encode('<script>not a photo</script>')), null);
});

test('both languages cover the same UI and every published sample asset exists', () => {
  assert.deepEqual(Object.keys(copy.mn).sort(), Object.keys(copy.en).sort());
  for (const product of products)
    for (const image of product.gallery) assert.ok(existsSync(`public${image}`));
  for (const material of materials) assert.ok(existsSync(`public${material.thumbnail}`));
  for (const material of materials) {
    assert.ok(material.pbr, `${material.id} needs full PBR surface maps`);
    for (const map of [
      material.pbr.color,
      material.pbr.normal,
      material.pbr.arm,
      material.pbr.mobileColor,
      material.pbr.mobileNormal,
      material.pbr.mobileArm,
    ].filter(Boolean))
      assert.ok(existsSync(`public${map}`));
  }
});
