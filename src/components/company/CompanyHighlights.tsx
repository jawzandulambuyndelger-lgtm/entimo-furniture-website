import { getCopy } from '@/data/copy';
import type { Locale } from '@/types';

export function CompanyHighlights({
  locale,
  compact = false,
}: {
  locale: Locale;
  compact?: boolean;
}) {
  const t = getCopy(locale);
  const stats = [
    ['2021', t.establishedLabel],
    ['1,500', `${t.factoryLabel} · ${t.squareMetres}`],
    ['20,000', t.capacityLabel],
    ['≈35', t.teamLabel],
    ['ISO 9001', t.qualityLabel],
  ];
  return (
    <section
      className={`company-highlights ${compact ? 'compact' : ''}`}
      aria-label={t.highlightsTitle}
    >
      {stats.map(([value, label], index) => (
        <div key={label}>
          <strong>
            {value}
            {index === 2 && <small>{t.perYear}</small>}
          </strong>
          <p>{label}</p>
        </div>
      ))}
    </section>
  );
}
