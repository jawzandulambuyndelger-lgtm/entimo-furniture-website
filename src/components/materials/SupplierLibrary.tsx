'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, X } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';
import type { MaterialSupplier } from '@/data/materials/suppliers';
import type { Locale } from '@/types';

export function SupplierLibrary({
  suppliers,
  locale,
  contactLabel,
}: {
  suppliers: MaterialSupplier[];
  locale: Locale;
  contactLabel: string;
}) {
  const [active, setActive] = useState<{ supplier: MaterialSupplier; index: number } | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active]);

  const closeLabel = locale === 'mn' ? 'Хаах' : 'Close';
  const detailHint = locale === 'mn' ? 'Дэлгэрэнгүй' : 'View details';

  return (
    <>
      <div className="supplier-editorial-grid">
        {suppliers.map((supplier, index) => {
          const num = `0${index + 1}`;
          return (
            <article key={supplier.id} className="supplier-editorial-card">
              <button
                type="button"
                className="supplier-editorial-trigger"
                onClick={() => setActive({ supplier, index })}
                aria-label={`${supplier.name} — ${detailHint}`}
              >
                <div className="supplier-editorial-meta">
                  <span className="supplier-editorial-index">{num}</span>
                  <span className="supplier-editorial-category">{supplier.type[locale]}</span>
                </div>
                <div className="supplier-editorial-media">
                  <Image
                    src={supplier.preview}
                    alt={`${supplier.name} — ${supplier.type[locale]}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
                <div className="supplier-editorial-body">
                  <div className="supplier-editorial-head">
                    <h3>{supplier.name}</h3>
                    <ArrowUpRight size={18} strokeWidth={1.35} aria-hidden="true" />
                  </div>
                  <p>{supplier.description[locale]}</p>
                </div>
              </button>
            </article>
          );
        })}
      </div>

      {active && (
        <div
          className="supplier-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="supplier-modal-title"
          onClick={() => setActive(null)}
        >
          <div className="supplier-modal" onClick={(event) => event.stopPropagation()}>
            <div className="supplier-modal-top">
              <div className="supplier-editorial-meta">
                <span className="supplier-editorial-index">0{active.index + 1}</span>
                <span className="supplier-editorial-category">
                  {active.supplier.type[locale]}
                </span>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label={closeLabel}
                onClick={() => setActive(null)}
              >
                <X size={18} strokeWidth={1.4} />
              </button>
            </div>
            <div className="supplier-modal-media">
              <Image
                src={active.supplier.preview}
                alt={`${active.supplier.name} — ${active.supplier.type[locale]}`}
                fill
                sizes="(max-width: 760px) 92vw, 560px"
              />
            </div>
            <div className="supplier-modal-content">
              <h3 id="supplier-modal-title">{active.supplier.name}</h3>
              <p className="supplier-modal-description">{active.supplier.description[locale]}</p>
              <Link href="/contact" className="text-link" onClick={() => setActive(null)}>
                {contactLabel}
                <ArrowUpRight size={16} strokeWidth={1.35} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
