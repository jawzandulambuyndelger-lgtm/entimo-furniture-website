'use client';
import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { company } from '@/lib/company';
import { getCopy } from '@/data/copy';
import type { Locale } from '@/types';

export function ShowroomMap({ locale }: { locale: Locale }) {
  const [loaded, setLoaded] = useState(false);
  const t = getCopy(locale);
  return (
    <section className="container showroom-map-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">{t.showroom}</p>
          <h2 className="section-title">{t.visitShowroom}</h2>
        </div>
        <div>
          <p className="section-copy">{t.showroomVisitBody}</p>
          <a className="text-link" href={company.map} target="_blank" rel="noopener noreferrer">
            {t.viewMap} ↗
          </a>
        </div>
      </div>
      <div className="showroom-map">
        {loaded ? (
          <iframe
            title={t.mapTitle}
            src={company.mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <div>
            <MapPin size={35} strokeWidth={1} />
            <p>{company.address[locale]}</p>
            <button className="button" onClick={() => setLoaded(true)}>
              {t.mapLoad}
            </button>
          </div>
        )}
      </div>
      <p className="map-caption">{t.mapCaption}</p>
    </section>
  );
}
