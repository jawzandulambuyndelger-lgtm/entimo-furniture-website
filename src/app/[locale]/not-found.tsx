'use client';
import { useTranslations } from 'next-intl';
import { ArrowLink } from '@/components/ui/Editorial';
export default function NotFound() {
  const t = useTranslations();
  return (
    <section className="container not-found">
      <h1 className="section-title">{t('notFoundTitle')}</h1>
      <p>{t('notFoundBody')}</p>
      <ArrowLink href="/" button>
        {t('returnHome')}
      </ArrowLink>
    </section>
  );
}
