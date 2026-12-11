import { demoProducts } from '@/data/products';
import type { ModelCategory, ComponentId, ProductConfiguration } from '@/types';
import modelManifest from '../../../public/models/manifest.json';

const surfaces = [
  'oak-natural',
  'walnut-smoked',
  'ivory',
  'taupe-matte',
  'sage-matte',
  'charcoal',
  'porcelain-gloss',
];
export const componentKeys = [
  'cabinet_body',
  'cabinet_door',
  'drawer_front',
  'countertop',
  'handle',
  'shelf',
  'decorative_panel',
] as const satisfies readonly ComponentId[];
export const componentLabels = {
  cabinet_body: 'body',
  cabinet_door: 'doors',
  drawer_front: 'drawers',
  countertop: 'countertop',
  handle: 'handles',
  shelf: 'shelves',
  decorative_panel: 'panel',
} as const;

const palettes: Record<ModelCategory, { body: string; front: string; top: string; panel: string }> =
  {
    kitchen: { body: 'oak-natural', front: 'taupe-matte', top: 'marble', panel: 'oak-natural' },
    wardrobe: { body: 'oak-natural', front: 'ivory', top: 'oak-natural', panel: 'walnut-smoked' },
    'living-room': {
      body: 'walnut-smoked',
      front: 'walnut-smoked',
      top: 'limestone',
      panel: 'walnut-smoked',
    },
    bedroom: {
      body: 'walnut-smoked',
      front: 'taupe-matte',
      top: 'limestone',
      panel: 'walnut-smoked',
    },
    bathroom: { body: 'oak-natural', front: 'oak-natural', top: 'marble', panel: 'oak-natural' },
    entrance: { body: 'oak-natural', front: 'ivory', top: 'limestone', panel: 'oak-natural' },
    custom: {
      body: 'walnut-smoked',
      front: 'sage-matte',
      top: 'walnut-smoked',
      panel: 'walnut-smoked',
    },
  };
const boundsFor = (category: ModelCategory) =>
  (modelManifest.find((model) => model.category === category)?.bounds || [2.4, 1.3, 0.9]) as [
    number,
    number,
    number,
  ];

export const productConfigurations: ProductConfiguration[] = demoProducts.map((product) => ({
  id: product.id,
  category: product.category,
  displayName: product.name,
  modelPath: product.modelPath || `/models/${product.category}/demo.glb`,
  isDemo: product.isDemo,
  bounds: boundsFor(product.category),
  meshMapping: Object.fromEntries(
    componentKeys
      .filter((key) =>
        modelManifest
          .find((model) => model.category === product.category)
          ?.components.includes(key),
      )
      .map((key) => [key, [key]]),
  ),
  availableMaterials: {
    cabinet_body: surfaces,
    cabinet_door: surfaces,
    drawer_front: surfaces,
    countertop: ['limestone', 'marble', ...surfaces],
    handle: ['bronze', 'black-metal', 'ivory'],
    shelf: surfaces,
    decorative_panel: surfaces,
  },
  defaultConfiguration: {
    cabinet_body: palettes[product.category].body,
    cabinet_door: palettes[product.category].front,
    drawer_front: palettes[product.category].front,
    countertop: palettes[product.category].top,
    handle: 'bronze',
    shelf: palettes[product.category].body,
    decorative_panel: palettes[product.category].panel,
  },
  camera: {
    position: [3.1, boundsFor(product.category)[1] * 0.48 + 1.6, 5.2],
    target: [0, boundsFor(product.category)[1] * 0.48, 0],
    minDistance: product.category === 'bedroom' ? 0.4 : 0.7,
    maxDistance: 15,
  },
}));

export const getProductConfiguration = (id: string) =>
  productConfigurations.find((configuration) => configuration.id === id);
