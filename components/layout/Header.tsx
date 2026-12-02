'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales, type Locale } from '@/lib/i18n';
import { useTranslations, useLocale } from 'next-intl';
import { gsap } from 'gsap';
import { useLenis } from '@/lib/lenis';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { SoundToggle } from '@/components/ui/SoundToggle';
import type { SiteConfig } from '@/lib/schema';

interface NavItem {
  href: string;
  label: string;
  count?: number;
}

interface HeaderProps {
  siteConfig: SiteConfig;
}

const localeNames: Record<Locale, string> = {
  en: 'EN',
  hi: 'HI',
};

export function Header({ siteConfig }: HeaderProps) {
  const pathname = usePathname();
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const { stop, start } = useLenis();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const lastScrollY = useRef(0);

  const navItems: NavItem[] = [
    { href: '/', label: 'navigation.home', count: 0 },
    { href: '/work', label: 'navigation.work', count: 4 },
    { href: '/services', label: 'navigation.services', count: 3 },
    { href: '/insights', label: 'navigation.insights', count: 3 },
    { href: '/about', label: 'navigation.about', count: 0 },
    { href: '/contact', label: 'navigation.contact', count: 0 },
  ];

  // Lightweight scroll handler (zero compositor blend overhead)
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollingDown = currentScrollY > lastScrollY.current;
      const pastThreshold = currentScrollY > 60;
      const nearTop = currentScrollY < 32;

      if (nearTop || mobileMenuOpen) {
        setHeaderHidden(false);
        setScrolled(false);
      } else if (pastThreshold) {
        setHeaderHidden(scrollingDown && currentScrollY - lastScrollY.current > 4);
        setScrolled(true);
      } else {
        setHeaderHidden(false);
        setScrolled(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen]);

  const getLocalizedHref = (href: string) => `/${locale}${href === '/' ? '' : href}`;

  const isActiveRoute = (href: string) => {
    const localizedHref = getLocalizedHref(href);
    return pathname === localizedHref || (href !== '/' && pathname.startsWith(localizedHref));
  };

  const navTextColor = 'var(--ink)';
  const pillBg = 'var(--bg-2)';
  const pillBorder = 'var(--line)';

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-[100] transition-all duration-300"
      style={{
        transform: headerHidden ? 'translateY(-100%)' : 'translateY(0)',
        backgroundColor: scrolled ? 'var(--bg)' : 'transparent',
        borderBottom: scrolled ? '1px solid var(--line)' : '1px solid transparent',
        color: navTextColor,
      }}
      role="banner"
      aria-hidden={headerHidden && !mobileMenuOpen}
    >
      <div className="container-portfolio">
        <div className="flex items-center justify-between h-16 lg:h-20 relative">
          {/* Logo / Wordmark */}
          <Link
            href={getLocalizedHref('/')}
            className="font-display font-semibold text-lg lg:text-xl tracking-tight relative z-10 transition-colors hover:text-[var(--accent)]"
            style={{ color: navTextColor }}
            aria-label={t('navigation.home')}
            data-cursor="link"
          >
            Vatsal Chauhan
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
            {navItems.map((item) => {
              const href = getLocalizedHref(item.href);
              const isActive = isActiveRoute(item.href);
              return (
                <Link
                  key={item.href}
                  href={href}
                  data-cursor="link"
                  className="relative font-mono text-xs uppercase tracking-wider transition-colors duration-200 group py-1"
                  style={{ color: isActive ? 'var(--accent)' : navTextColor }}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {isActive && (
                    <span
                      className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent)' }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="inline-flex items-center">
                    <span>{t(item.label)}</span>
                    {item.count && item.count > 0 ? (
                      <span className="ml-1.5 font-mono text-[0.625rem] opacity-55 group-hover:opacity-100">
                        {item.count}
                      </span>
                    ) : null}
                  </span>
                  <span
                    className="absolute bottom-0 left-0 w-full h-px origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
                    style={{ backgroundColor: 'var(--accent)' }}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right side: Resume pill + Sound toggle + Theme toggle + Locale + Mobile menu button */}
          <div className="flex items-center gap-2.5 lg:gap-3 relative z-10">
            <Link
              href={getLocalizedHref('/resume')}
              data-cursor="link"
              data-cursor-label="RESUME"
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider transition-all duration-300 hover:scale-105"
              style={{
                backgroundColor: isActiveRoute('/resume') ? 'var(--accent)' : 'rgba(255, 90, 54, 0.14)',
                border: '1px solid rgba(255, 90, 54, 0.48)',
                color: isActiveRoute('/resume') ? '#FFFFFF' : 'var(--accent)',
              }}
            >
              <span>{t('navigation.resume')}</span>
              <span>↗</span>
            </Link>

            <SoundToggle
              style={{
                color: navTextColor,
                backgroundColor: pillBg,
                border: `1px solid ${pillBorder}`,
              }}
            />

            <ThemeToggle
              style={{
                color: navTextColor,
                backgroundColor: pillBg,
                border: `1px solid ${pillBorder}`,
              }}
            />

            {/* Locale Selector */}
            <div className="relative group">
              <button
                className="flex items-center gap-1 px-3 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider transition-colors"
                style={{
                  color: navTextColor,
                  border: `1px solid ${pillBorder}`,
                  backgroundColor: pillBg,
                }}
                aria-haspopup="listbox"
                aria-label="Select language"
                data-cursor="link"
              >
                {localeNames[locale]}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <ul
                className="absolute right-0 top-full mt-2 min-w-[110px] rounded-[12px] shadow-xl border py-1.5 opacity-0 invisible translate-y-2 transition-all duration-200 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0"
                role="listbox"
                aria-label="Languages"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--line)' }}
              >
                {locales.map((loc) => (
                  <li key={loc} role="option" aria-selected={loc === locale}>
                    <Link
                      href={pathname.replace(`/${locale}`, `/${loc}`)}
                      className="block px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors hover:bg-[var(--bg-2)]"
                      style={{ color: loc === locale ? 'var(--accent)' : 'var(--ink)' }}
                      onClick={() => setMobileMenuOpen(false)}
                      data-cursor="link"
                    >
                      {localeNames[loc]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 rounded-lg transition-colors"
              style={{ color: navTextColor, backgroundColor: pillBg, border: `1px solid ${pillBorder}` }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? t('navigation.close') : t('navigation.menu')}
              data-cursor="link"
            >
              {mobileMenuOpen ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navItems={navItems}
        locale={locale}
        pathname={pathname}
        getLocalizedHref={getLocalizedHref}
        stopLenis={stop}
        startLenis={start}
        siteConfig={siteConfig}
      />
    </header>
  );
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navItems: NavItem[];
  locale: Locale;
  pathname: string;
  getLocalizedHref: (href: string) => string;
  stopLenis: () => void;
  startLenis: () => void;
  siteConfig: SiteConfig;
}

function MobileMenu({
  isOpen,
  onClose,
  navItems,
  pathname,
  getLocalizedHref,
  stopLenis,
  startLenis,
  siteConfig,
}: MobileMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const t = useTranslations();

  useEffect(() => {
    if (isOpen) {
      stopLenis();
      document.body.style.overflow = 'hidden';
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      document.addEventListener('keydown', handleEscape);
      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = '';
        startLenis();
      };
    } else {
      document.body.style.overflow = '';
      startLenis();
    }
  }, [isOpen, onClose, stopLenis, startLenis]);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu || !isOpen) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        menu,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0)', duration: 0.55, ease: 'power3.inOut' }
      );
      gsap.fromTo(
        '.mobile-menu-link',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, delay: 0.15, ease: 'expo.out' }
      );
    }, menu);

    return () => ctx.revert();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      id="mobile-menu"
      className="fixed inset-0 z-[200] flex flex-col pt-20"
      style={{
        backgroundColor: '#0D0D0C',
        color: '#F4F1EA',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile menu"
    >
      <button
        onClick={onClose}
        aria-label={t('navigation.close')}
        className="absolute top-5 right-6 p-2 rounded-full border border-white/15 text-white hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
        data-cursor="link"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div className="flex-1 overflow-y-auto p-8 lg:p-12 flex flex-col justify-between">
        <nav className="mb-12" aria-label="Mobile navigation">
          {navItems.map((item) => {
            const href = getLocalizedHref(item.href);
            const isActive = pathname === href || (item.href !== '/' && pathname.startsWith(href));
            return (
              <Link
                key={item.href}
                href={href}
                className="mobile-menu-link block mb-6 font-display text-3xl font-medium leading-[1.05] transition-colors hover:text-[var(--accent)]"
                style={{ color: isActive ? 'var(--accent)' : '#F4F1EA' }}
                aria-current={isActive ? 'page' : undefined}
                onClick={onClose}
                data-cursor="link"
              >
                {t(item.label)}
              </Link>
            );
          })}
          <Link
            href={getLocalizedHref('/resume')}
            className="mobile-menu-link block mb-6 font-display text-3xl font-medium leading-[1.05] text-[var(--accent)]"
            onClick={onClose}
            data-cursor="link"
            data-cursor-label="RESUME"
          >
            {t('navigation.resume')} ↗
          </Link>
        </nav>

        <div className="border-t border-white/15 pt-6">
          <a
            href={`mailto:${siteConfig.email}`}
            className="font-mono text-sm uppercase tracking-wider mb-4 block hover:text-[var(--accent)] transition-colors"
            style={{ color: '#F4F1EA' }}
          >
            {siteConfig.email}
          </a>
        </div>
      </div>
    </div>
  );
}
