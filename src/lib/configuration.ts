import {
  componentKeys,
  getProductConfiguration,
  productConfigurations,
} from '@/data/product-configurations';
import { getMaterial } from '@/data/materials';
import type { ComponentId, ConfigurationSelection, ProductConfiguration } from '@/types';

export type SearchValues = Record<string, string | string[] | undefined>;
export function selectionFromSearch(search: SearchValues): ConfigurationSelection {
  const productId = typeof search.product === 'string' ? search.product : '';
  const config = getProductConfiguration(productId) || productConfigurations[0];
  const selected = { ...config.defaultConfiguration };
  // Links created before separate drawer controls used the door finish for both.
  if (
    !search.drawer_front &&
    typeof search.cabinet_door === 'string' &&
    config.availableMaterials.drawer_front?.includes(search.cabinet_door)
  )
    selected.drawer_front = search.cabinet_door;
  for (const key of componentKeys) {
    const value = search[key];
    if (typeof value === 'string' && config.availableMaterials[key]?.includes(value))
      selected[key] = value;
  }
  if (typeof search.material === 'string' && getMaterial(search.material)) {
    const material = getMaterial(search.material)!;
    const preferred: ComponentId =
      material.kind === 'stone'
        ? 'countertop'
        : material.kind === 'hardware'
          ? 'handle'
          : config.meshMapping.cabinet_door
            ? 'cabinet_door'
            : 'drawer_front';
    if (config.availableMaterials[preferred]?.includes(material.id))
      selected[preferred] = material.id;
  }
  return makeSelection(config, selected);
}

export function makeSelection(
  config: ProductConfiguration,
  selected: Record<ComponentId, string>,
): ConfigurationSelection {
  return {
    productId: config.id,
    modelName: config.modelPath,
    materials: { ...selected },
    isDemo: config.isDemo,
  };
}

export function selectionQuery(selection: ConfigurationSelection) {
  return new URLSearchParams({ product: selection.productId, ...selection.materials }).toString();
}

export function downloadJson(value: unknown, filename: string) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: 'application/json;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
