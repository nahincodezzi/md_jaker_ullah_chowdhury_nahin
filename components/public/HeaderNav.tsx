'use client';

import { useEffect, useRef, useState } from 'react';
import type { ActiveCvInfo, HeaderContent, NavItemRow, SiteSettingsContent } from '@/lib/db/types';

interface HeaderNavProps {
  header: HeaderContent;
  navItems: NavItemRow[];
  siteSettings: SiteSettingsContent;
  activeCv: ActiveCvInfo | null;
}

export function HeaderNav({ header, navItems, siteSettings, activeCv }: HeaderNavProps) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeHref, setActiveHref] = useState<string>('');
  const navRef = useRef<HTMLElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  const applyTheme = (next: 'dark' | 'light') => {
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        'content',
        next === 'dark' ? siteSettings.theme_color_dark || '#0A0E17' : siteSettings.theme_color_light || '#F8FAFC'
      );
    }
    window.dispatchEvent(new CustomEvent('portfolio:theme-change', { detail: { theme: next } }));
  };

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    const resolved: 'dark' | 'light' =
      current === 'light' || current === 'dark'
        ? current
        : siteSettings.default_theme === 'system'
          ? window.matchMedia('(prefers-color-scheme: light)').matches
            ? 'light'
            : 'dark'
          : siteSettings.default_theme === 'light'
            ? 'light'
            : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    queueMicrotask(() => setTheme(resolved));
  }, [siteSettings.default_theme]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docH > 0 ? (y / docH) * 100 : 0);
      setIsScrolled(y > 15);
      setShowTop(y > 500);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window) || navItems.length === 0) return;
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            setActiveHref(`#${en.target.id}`);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    navItems.forEach((item) => {
      if (item.href.startsWith('#')) {
        const el = document.querySelector(item.href);
        if (el) spy.observe(el);
      }
    });
    return () => spy.disconnect();
  }, [navItems]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (navRef.current && !navRef.current.contains(t) && toggleRef.current && !toggleRef.current.contains(t)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const cvHref = activeCv ? '/cv' : '#';
  const cvFilename = activeCv?.download_filename ?? 'CV.pdf';

  return (
    <>
      {siteSettings.scroll_progress_enabled && (
        <div
          className="scroll-progress"
          id="scrollProgress"
          aria-hidden="true"
          style={{ width: `${progress}%` }}
        />
      )}

      <header className={`header${isScrolled ? ' is-scrolled' : ''}`} id="header">
        <div className="container header__inner">
          <a href="#top" className="logo" aria-label={header.brand_aria_label}>
            <span className="logo__badge" aria-hidden="true">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <span className="logo__name">{header.brand_name}</span>
          </a>

          <nav ref={navRef} className={`nav${menuOpen ? ' is-open' : ''}`} id="nav" aria-label="Main Navigation">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={`nav__link${activeHref === item.href ? ' is-active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header__actions">
            {header.show_theme_toggle && (
              <button
                type="button"
                className="theme-toggle"
                id="themeToggle"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                onClick={() => applyTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                {theme === 'dark' ? (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="5" />
                    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                  </svg>
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button>
            )}

            <a href={cvHref} className="btn btn--ghost btn--sm" download={cvFilename} aria-label="Download CV">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {header.cv_button_label}
            </a>

            <a href={header.hire_button_href} className="btn btn--primary btn--sm">
              {header.hire_button_label}
            </a>

            <button
              ref={toggleRef}
              type="button"
              className="nav-toggle"
              id="navToggle"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="nav"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {siteSettings.back_to_top_enabled && (
        <button
          type="button"
          className={`to-top${showTop ? ' is-visible' : ''}`}
          id="toTop"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
      )}
    </>
  );
}
