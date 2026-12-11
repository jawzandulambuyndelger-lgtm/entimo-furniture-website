import { Link } from '@/lib/i18n/navigation';
import { getCopy } from '@/data/copy';
import { company } from '@/lib/company';
import type { Locale } from '@/types';
import { Logo } from './Logo';

export function Footer({ locale }: { locale: Locale }) {
  const t = getCopy(locale);
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="logo-link">
              <Logo locale={locale} variant="light" />
            </Link>
            <p>{t.footerLine}</p>
            <span className="eyebrow">{t.footerNote}</span>
          </div>
          <div>
            <h2 className="footer-heading">{locale === 'mn' ? 'Цэс' : 'Menu'}</h2>
            <nav className="footer-links">
              {(['about', 'projects', 'materials', 'contact'] as const).map((key) => (
                <Link key={key} href={`/${key}`}>
                  {t[key]}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <h2 className="footer-heading">{t.connect}</h2>
            <div className="footer-links">
              {company.facebook && (
                <a href={company.facebook} target="_blank" rel="noopener noreferrer">
                  {t.facebook} ↗
                </a>
              )}
              {company.email && <a href={`mailto:${company.email}`}>{company.email}</a>}
              {[company.phone, company.secondaryPhone].map((phone) => (
                <a key={phone} href={`tel:${phone.replace(/[^+\d]/g, '')}`}>
                  {phone}
                </a>
              ))}
              {company.instagram && (
                <a href={company.instagram} target="_blank" rel="noopener noreferrer">
                  {t.instagram} ↗
                </a>
              )}
              <p>
                {locale === 'mn'
                  ? 'Улаанбаатар хот, ХУД, 18-р хороо, Гэрлүг Виста хотхон, К-7 блок'
                  : company.address.en}
              </p>
              <p>
                {t.daily} · {company.hours.opens}–{company.hours.closes}
              </p>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {t.legalName}. {t.rights}
          </span>
        </div>
      </div>
    </footer>
  );
}
