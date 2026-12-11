'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Check, Download, Info, RotateCcw } from 'lucide-react';
import {
  getProductConfiguration,
  productConfigurations,
  componentKeys,
  componentLabels,
} from '@/data/product-configurations';
import { getMaterial, materials } from '@/data/materials';
import { downloadJson, makeSelection, selectionQuery } from '@/lib/configuration';
import type { ComponentId, ConfigurationSelection, Locale, MaterialKind } from '@/types';

function ViewerLoading() {
  const t = useTranslations();
  return (
    <div className="viewer-loading">
      <span className="loader-line" />
      <p>{t('loadingModel')}</p>
    </div>
  );
}
const Product3DViewer = dynamic(() => import('./Product3DViewer'), {
  ssr: false,
  loading: ViewerLoading,
});

export function ProductConfigurator({ initial }: { initial: ConfigurationSelection }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [productId, setProductId] = useState(initial.productId);
  const [selected, setSelected] = useState(initial.materials);
  const [component, setComponent] = useState<ComponentId>(() =>
    getProductConfiguration(initial.productId)!.meshMapping.cabinet_door
      ? 'cabinet_door'
      : 'drawer_front',
  );
  const [kind, setKind] = useState<MaterialKind | 'all'>('all');
  const [status, setStatus] = useState('');
  const configuration = getProductConfiguration(productId)!;
  const selection = makeSelection(configuration, selected);
  const available = materials.filter((material) =>
    configuration.availableMaterials[component]?.includes(material.id),
  );
  const kinds = [...new Set(available.map((material) => material.kind))];
  const visible = available.filter((material) => kind === 'all' || material.kind === kind);
  function updateUrl(id: string, values: Record<ComponentId, string>) {
    const config = getProductConfiguration(id)!;
    window.history.replaceState(null, '', `?${selectionQuery(makeSelection(config, values))}`);
  }
  function changeProduct(id: string) {
    const config = getProductConfiguration(id)!;
    setProductId(id);
    setSelected({ ...config.defaultConfiguration });
    setComponent(
      config.meshMapping.cabinet_door
        ? 'cabinet_door'
        : componentKeys.find((key) => config.meshMapping[key])!,
    );
    setKind('all');
    setStatus('');
    updateUrl(id, config.defaultConfiguration);
  }
  function chooseMaterial(id: string) {
    const updated = { ...selected, [component]: id };
    setSelected(updated);
    setStatus('');
    updateUrl(productId, updated);
  }
  function reset() {
    setSelected({ ...configuration.defaultConfiguration });
    updateUrl(productId, configuration.defaultConfiguration);
    setStatus(t('resetConfirm'));
  }
  function saveInquiryPreview(screenshot: string) {
    setStatus(t('previewSaved'));
    try {
      if (screenshot.length < 1_300_000) {
        sessionStorage.setItem(
          'entimo-preview',
          JSON.stringify({ query: selectionQuery(selection), screenshot }),
        );
        setStatus(t('previewAttached'));
      } else sessionStorage.removeItem('entimo-preview');
    } catch {
      /* Downloaded previews can also be added using the reference-image field. */
    }
  }
  return (
    <div className="container">
      <div className="configurator-layout">
        <div className="configurator-viewer">
          <div className="viewer-topline">
            <span className="demo-badge">
              {t(configuration.isDemo ? 'demonstration' : 'view3d')}
            </span>
            <span className="viewer-count">
              {String(
                productConfigurations.findIndex((item) => item.id === productId) + 1,
              ).padStart(2, '0')}{' '}
              / {String(productConfigurations.length).padStart(2, '0')}
            </span>
          </div>
          <Product3DViewer
            configuration={configuration}
            selected={selected}
            onScreenshotError={() => setStatus(t('screenshotError'))}
            onScreenshotSaved={saveInquiryPreview}
          />
        </div>
        <aside className="configurator-panel">
          <label htmlFor="design" className="eyebrow block">
            {t('selectDesign')}
          </label>
          <select
            id="design"
            value={productId}
            onChange={(event) => changeProduct(event.target.value)}
            className="design-select"
          >
            {productConfigurations.map((item) => (
              <option key={item.id} value={item.id}>
                {item.displayName[locale]}
              </option>
            ))}
          </select>
          <p className="eyebrow">{t('customize')}</p>
          <h2>{t(componentLabels[component])}</h2>
          <div className="component-tabs" aria-label={t('component')}>
            {componentKeys
              .filter((key) => configuration.meshMapping[key])
              .map((key) => (
                <button
                  key={key}
                  aria-pressed={component === key}
                  onClick={() => {
                    setComponent(key);
                    setKind('all');
                  }}
                >
                  <span
                    className="component-dot"
                    style={{ background: getMaterial(selected[key])?.color }}
                  />
                  {t(componentLabels[key])}
                </button>
              ))}
          </div>
          <span className="material-group-label">{t('sampleFinish')}</span>
          <div className="config-tabs" aria-label={t('materials')}>
            <button aria-pressed={kind === 'all'} onClick={() => setKind('all')}>
              {t('allMaterials')}
            </button>
            {kinds.map((item) => (
              <button key={item} aria-pressed={kind === item} onClick={() => setKind(item)}>
                {t(item)}
              </button>
            ))}
          </div>
          <div className="swatch-grid" aria-label={t('selectedFinish')}>
            {visible.map((material) => (
              <button
                key={material.id}
                className="material-swatch"
                aria-pressed={selected[component] === material.id}
                onClick={() => chooseMaterial(material.id)}
                aria-label={`${material.name[locale]} · ${material.finish[locale]}`}
              >
                <span className="swatch-texture">
                  <Image src={material.thumbnail} alt="" width={35} height={35} />
                  {selected[component] === material.id && (
                    <span className="swatch-check">
                      <Check size={9} />
                    </span>
                  )}
                </span>
                <span>{material.name[locale]}</span>
              </button>
            ))}
          </div>
          <div className="current-material">
            <span>{t('selectedFinish')}</span>
            <strong>{getMaterial(selected[component])?.name[locale]}</strong>
          </div>
          <p className="preview-hint">{t('previewHint')}</p>
          <button className="reset-finishes" onClick={reset}>
            <RotateCcw size={12} />
            {t('resetConfiguration')}
          </button>
          {configuration.isDemo && (
            <p className="configurator-disclaimer">{t('demoExplanation')}</p>
          )}
          <p className="toast" role="status">
            {status}
          </p>
        </aside>
      </div>
      <div className="configurator-bottom">
        <div className="notice">
          <Info size={15} />
          <p>{t('materialDisclaimer')}</p>
        </div>
        <button
          className="text-link"
          onClick={() => downloadJson(selection, `ENTIMO-${configuration.id}.json`)}
        >
          {t('downloadSelection')}
          <Download size={15} />
        </button>
      </div>
    </div>
  );
}
