'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ArrowUpRight } from 'lucide-react';
import { productConfigurations } from '@/data/product-configurations';

const Viewer = dynamic(() => import('@/components/configurator/Product3DViewer'), { ssr: false });

export function Home3DTeaser() {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const config = productConfigurations[0];
  return (
    <div className="home-viewer">
      {open ? (
        <Viewer
          configuration={config}
          selected={config.defaultConfiguration}
          onScreenshotError={() => setError(t('screenshotError'))}
        />
      ) : (
        <>
          <Image
            className="teaser-model-poster"
            src="/images/demos/demo-kitchen.webp"
            fill
            alt={t('demonstration')}
            sizes="(max-width:760px) 100vw, 55vw"
          />
          <button className="button activate-preview" onClick={() => setOpen(true)}>
            {t('launchPreview')}
            <ArrowUpRight size={17} />
          </button>
        </>
      )}
      {error && (
        <p className="teaser-error" role="status">
          {error}
        </p>
      )}
    </div>
  );
}
