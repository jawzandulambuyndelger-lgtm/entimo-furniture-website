'use client';
import { useTranslations } from 'next-intl';
export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations();
  return (
    <section className="container not-found">
      <h1 className="section-title">{t('errorTitle')}</h1>
      <p>{t('errorBody')}</p>
      <button className="button" onClick={reset}>
        {t('reset')}
      </button>
    </section>
  );
}
