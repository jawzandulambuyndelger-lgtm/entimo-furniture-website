'use client';
import { useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowUpRight, Info } from 'lucide-react';
import { materials } from '@/data/materials';
import { Link } from '@/lib/i18n/navigation';
import type { Locale, MaterialKind } from '@/types';

export function MaterialLibrary() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [filter, setFilter] = useState<MaterialKind | 'board' | 'all'>('all');
  const filters = [
    'all',
    'wood',
    'board',
    'stone',
    'solid',
    'matte',
    'glossy',
    'hardware',
  ] as const;
  const filtered = materials.filter(
    (material) =>
      filter === 'all' ||
      material.kind === filter ||
      (filter === 'board' && ['matte', 'glossy', 'solid'].includes(material.kind)),
  );
  return (
    <section className="container material-library">
      <div className="notice catalog-notice">
        <Info size={15} aria-hidden="true" />
        <p>{t('materialDisclaimer')}</p>
      </div>
      <div className="catalog-toolbar" aria-label={t('materials')}>
        {filters.map((kind) => (
          <button
            key={kind}
            className="filter-button"
            aria-pressed={filter === kind}
            onClick={() => setFilter(kind)}
          >
            {t(kind === 'all' ? 'allMaterials' : kind)}
          </button>
        ))}
      </div>
      <div className="material-grid" aria-live="polite">
        {filtered.map((material) => (
          <article className="material-card" key={material.id}>
            <div className="material-image">
              <Image
                src={material.thumbnail}
                fill
                alt={material.name[locale]}
                sizes="(max-width: 760px) 45vw, 30vw"
              />
              {material.isDemo && <span className="image-tag">{t('sampleFinish')}</span>}
            </div>
            <p className="eyebrow">{t(material.kind)}</p>
            <h2>{material.name[locale]}</h2>
            <p>{material.description[locale]}</p>
            <dl>
              <dt>{t('color')}</dt>
              <dd>{material.colorName[locale]}</dd>
              <dt>{t('finish')}</dt>
              <dd>{material.finish[locale]}</dd>
            </dl>
            <Link className="text-link" href={`/configurator?material=${material.id}`}>
              {t('useIn3d')}
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
