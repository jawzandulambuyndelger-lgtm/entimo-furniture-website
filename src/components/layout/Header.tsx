'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link, usePathname, useRouter } from '@/lib/i18n/navigation';
import type { Locale } from '@/types';
import { Logo } from './Logo';

const links = [
  ['/', 'home'],
  ['/about', 'about'],
  ['/projects', 'projects'],
  ['/materials', 'materials'],
  ['/contact', 'contact'],
] as const;

export function Header() {
  const t = useTranslations();
  const pathname = usePathname();
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const isPopState = useRef(false);
  const prevPath = useRef(pathname);
  const home = pathname === '/';
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    const onPopState = () => {
      isPopState.current = true;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);
  useEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      if (!isPopState.current && !window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
      isPopState.current = false;
    }
  }, [pathname]);
  function changeLanguage(target: Locale) {
    const query = Object.fromEntries(new URLSearchParams(window.location.search));
    router.replace({ pathname, query }, { locale: target, scroll: false });
  }
  const languageButtons = (
    <div className="language-switch" aria-label={t('language')}>
      {(['mn', 'en'] as const).map((lang) => (
        <button
          key={lang}
          onClick={() => changeLanguage(lang)}
          aria-current={lang === locale ? 'true' : undefined}
          aria-label={lang === 'mn' ? 'Монгол хэл' : 'English'}
          lang={lang}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
  return (
    <>
      <a className="skip-link" href="#main">
        {t('skip')}
      </a>
      <header
        className={`site-header ${home && !scrolled ? 'header-transparent' : 'header-solid'}`}
      >
        <div className="header-inner">
          <Link href="/" className="logo-link" aria-label="ENTIMO">
            <Logo locale={locale} priority variant="light" />
          </Link>
          <nav className="desktop-nav" aria-label={t('navigate')}>
            {links.map(([href, key]) => (
              <Link
                key={href}
                href={href}
                className={
                  pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))
                    ? 'active'
                    : ''
                }
                aria-current={pathname === href ? 'page' : undefined}
              >
                {t(key)}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            {languageButtons}
            <button
              className="menu-toggle"
              aria-label={t('menu')}
              aria-haspopup="dialog"
              onClick={() => dialog.current?.showModal()}
            >
              <Menu size={25} strokeWidth={1.3} />
            </button>
          </div>
        </div>
      </header>
      <dialog ref={dialog} className="mobile-menu" aria-label={t('navigate')}>
        <div className="mobile-menu-top">
          <Link href="/" className="logo-link" onClick={() => dialog.current?.close()}>
            <Logo locale={locale} />
          </Link>
          <button
            aria-label={t('close')}
            className="icon-button"
            onClick={() => dialog.current?.close()}
          >
            <X strokeWidth={1.2} />
          </button>
        </div>
        <nav>
          {links.map(([href, key], index) => (
            <Link key={href} href={href} onClick={() => dialog.current?.close()}>
              <span className="menu-index">0{index + 1}</span>
              {t(key)}
              <ArrowUpRight size={22} strokeWidth={1} />
            </Link>
          ))}
        </nav>
        <div className="mobile-menu-bottom">
          {languageButtons}
        </div>
      </dialog>
    </>
  );
}
