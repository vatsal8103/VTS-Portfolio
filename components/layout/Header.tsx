'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales, defaultLocale, type Locale } from '@/i18n';
import { useTranslations, useLocale } from 'next-intl';
import { useTheme } from '@/hooks/useReducedMotion';
import { gsap } from 'gsap';
import { useLenis } from '@/lib/lenis';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

interface NavItem {
  href: string;
  label: string;
  count?: number;
}

export function Header() {
  const pathname = usePathname();
  const locale = useLocale() as Locale;
  const t = useTranslations('common');
  const { theme, toggleTheme } = useTheme();
  const { stop, start } = useLenis();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const lastScrollY = useRef(0);

  // Navigation items with counts from content
  const navItems: NavItem[] = [
    { href: '/', label: 'navigation.home', count: 0 },
    { href: '/work', label: 'navigation.work', count: 4 }, // projects count
    { href: '/insights', label: 'navigation.insights', count: 3 }, // articles count
    { href: '/about', label: 'navigation.about', count: 0 },
    { href: '/contact', label: 'navigation.contact', count: 0 },
  ];

  // Handle scroll for hide-on-scroll behavior
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollingDown = currentScrollY > lastScrollY.current;
      const pastThreshold = currentScrollY > 80;
      const nearTop = currentScrollY < 40;

      // Always visible at top (<40px) and when menu is open
      if (nearTop || mobileMenuOpen) {
        setHeaderHidden(false);
        setScrolled(pastThreshold);
      } else if (pastThreshold) {
        // Hide on scroll down, show on scroll up
        if (scrollingDown) {
          setHeaderHidden(true);
        } else {
          setHeaderHidden(false);
        }
        setScrolled(true);
      } else {
        setHeaderHidden(false);
        setScrolled(pastThreshold);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen]);

  // Split text animation for logo
  const logoRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const logo = logoRef.current;
    if (!logo) return;

    const split = SplitText.create(logo, { type: 'chars', charsClass: 'logo-char' });

    const handleMouseEnter = () => {
      gsap.to(split.chars, {
        yPercent: -100,
        duration: 0.5,
        stagger: 0.02,
        ease: 'power3.out',
        onComplete: () => {
          gsap.set(split.chars, { yPercent: 100 });
          gsap.to(split.chars, { yPercent: 0, duration: 0.5, stagger: 0.02, ease: 'power3.out' });
        },
      });
    };

    logo.addEventListener('mouseenter', handleMouseEnter);
    return () => {
      logo.removeEventListener('mouseenter', handleMouseEnter);
      split.revert();
    };
  }, []);

  const getLocalizedHref = (href: string) => {
    return `/${locale}${href}`;
  };

  const isActiveRoute = (href: string) => {
    const localizedHref = getLocalizedHref(href);
    return pathname === localizedHref || (href !== '/' && pathname.startsWith(localizedHref));
  };

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-[100] transition-all duration-500"
      style={{
        transform: headerHidden ? 'translateY(-100%)' : 'translateY(0)',
        mixBlendMode: 'difference',
        color: 'var(--bg)',
        backgroundColor: 'transparent',
      }}
      role="banner"
      aria-hidden={headerHidden && !mobileMenuOpen}
    >
      <div className="container-portfolio">
        <div className="flex items-center justify-between h-16 lg:h-20 relative">
          {/* Logo / Wordmark */}
          <Link
            ref={logoRef}
            href={getLocalizedHref('/')}
            className="font-display font-medium text-xl tracking-tight relative z-10"
            style={{ color: 'var(--bg)' }}
            aria-label={t('navigation.home')}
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
                  className="relative font-mono text-xs uppercase tracking-wider transition-colors duration-300 group"
                  style={{ color: 'var(--bg)' }}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {/* Active dot */}
                  {isActive && (
                    <span
                      className="absolute -left-6 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
                      style={{ backgroundColor: 'var(--accent)' }}
                      aria-hidden="true"
                    />
                  )}
                  {/* Text roll hover effect */}
                  <span className="relative flex overflow-hidden" style={{ height: '1.2em' }}>
                    <span className="block transition-transform duration-500 ease-soft group-hover:translate-y-[-100%]">
                      {t(item.label)}
                    </span>
                    <span className="absolute left-0 top-0 block translate-y-full transition-transform duration-500 ease-soft group-hover:translate-y-[-100%]">
                      {t(item.label)}
                    </span>
                  </span>
                  {/* Count badge */}
                  {item.count && item.count > 0 && (
                    <span className="ml-2 font-mono text-[0.625rem] uppercase tracking-wider opacity-60 group-hover:opacity-100 transition-opacity">
                      {item.count}
                    </span>
                  )}
                  {/* Underline animation */}
                  <span
                    className="absolute bottom-0 left-0 w-full h-px origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-soft"
                    style={{ backgroundColor: 'var(--accent)' }}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right side: Theme toggle + Locale + Mobile menu button */}
          <div className="flex items-center gap-4 relative z-10">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full transition-colors hover:bg-bg-2/50"
              style={{ color: 'var(--bg)', backgroundColor: 'rgba(255,255,255,0.1)' }}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'light' ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              )}
            </button>

            {/* Locale Selector */}
            <div className="relative">
              <button
                className="flex items-center gap-1 px-3 py-1.5 rounded-pill font-mono text-xs uppercase tracking-wider transition-colors hover:bg-bg-2/50"
                style={{ color: 'var(--bg)', border: '1px solid rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.1)' }}
                aria-haspopup="listbox"
                aria-label="Select language"
              >
                {localeNames[locale]}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <ul className="absolute right-0 top-full mt-2 min-w-[120px] rounded-card shadow-lg border border-line/50 bg-bg py-2 opacity-0 invisible translate-y-2 transition-all duration-200 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0" role="listbox" aria-label="Languages" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--line)' }}>
                {locales.map((loc) => (
                  <li key={loc} role="option" aria-selected={loc === locale}>
                    <Link
                      href={pathname.replace(`/${locale}`, `/${loc}`)}
                      className="block px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors"
                      style={{ color: loc === locale ? 'var(--accent)' : 'var(--ink)' }}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {localeNames[loc]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 rounded-lg transition-colors hover:bg-bg-2/50"
              style={{ color: 'var(--bg)', backgroundColor: 'rgba(255,255,255,0.1)' }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? t('navigation.close') : t('navigation.menu')}
            >
              {mobileMenuOpen ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
      />
    </header>
  );
}

// Locale names for selector
const localeNames: Record<Locale, string> = {
  en: 'EN',
  hi: 'HI',
};

// Mobile Menu Component
interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navItems: NavItem[];
  locale: Locale;
  pathname: string;
  getLocalizedHref: (href: string) => string;
  stopLenis: () => void;
  startLenis: () => void;
}

function MobileMenu({
  isOpen,
  onClose,
  navItems,
  locale,
  pathname,
  getLocalizedHref,
  stopLenis,
  startLenis,
}: MobileMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const t = useTranslations('common');
  const siteConfig = {
    email: 'vatsalchauhan8103@gmail.com',
    socials: {
      github: 'https://github.com/vatsal8103',
      linkedin: 'https://www.linkedin.com/in/vatsal-chauhan-653354329/',
      leetcode: 'https://leetcode.com/u/vatsal8103/',
    },
  };

  // Handle Lenis stop/start and focus trap
  useEffect(() => {
    if (isOpen) {
      stopLenis();
      document.body.style.overflow = 'hidden';
      // Focus trap
      const focusableElements = menuRef.current?.querySelectorAll(
        'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements?.[0] as HTMLElement;
      const lastElement = focusableElements?.[focusableElements.length - 1] as HTMLElement;
      firstElement?.focus();

      const handleTab = (e: KeyboardEvent) => {
        if (e.key !== 'Tab') return;
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
      };

      document.addEventListener('keydown', handleTab);
      return () => {
        document.removeEventListener('keydown', handleTab);
        document.body.style.overflow = '';
        startLenis();
      };
    } else {
      document.body.style.overflow = '';
      startLenis();
    }
  }, [isOpen, stopLenis, startLenis]);

  // Escape key to close
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Animation
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    const ctx = gsap.context(() => {
      if (isOpen) {
        gsap.set(menu, { clipPath: 'inset(0 0 100% 0)' });
        gsap.to(menu, {
          clipPath: 'inset(0)',
          duration: 0.8,
          ease: 'ease-in-out-quart',
        });
        gsap.to('.mobile-menu-link', {
          yPercent: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.07,
          delay: 0.25,
          ease: 'power3.out',
        });
        gsap.to('.mobile-menu-footer', {
          opacity: 1,
          y: 0,
          duration: 0.5,
          delay: 0.5,
          ease: 'power3.out',
        });
      } else {
        gsap.to('.mobile-menu-link', {
          yPercent: 110,
          opacity: 0,
          duration: 0.4,
          stagger: 0.03,
          ease: 'power3.in',
        });
        gsap.to('.mobile-menu-footer', {
          opacity: 0,
          y: 20,
          duration: 0.3,
          ease: 'power3.in',
        });
        gsap.to(menu, {
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.6,
          delay: 0.2,
          ease: 'ease-in-out-quart',
        });
      }
    }, menu);

    return () => ctx.revert();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      id="mobile-menu"
      className="fixed inset-0 z-[200] flex flex-col"
      style={{
        backgroundColor: 'var(--ink)',
        color: 'var(--bg)',
        clipPath: 'inset(0 0 100% 0)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile menu"
    >
      <div className="flex-1 overflow-y-auto p-8 lg:p-12">
        {/* Navigation Links */}
        <nav className="mb-12" aria-label="Mobile navigation">
          {navItems.map((item, index) => {
            const href = getLocalizedHref(item.href);
            const isActive = pathname === href || (item.href !== '/' && pathname.startsWith(href));
            return (
              <Link
                key={item.href}
                href={href}
                className="mobile-menu-link block mb-6 font-display text-3xl lg:text-4xl font-medium leading-[1.0] transition-colors"
                style={{
                  color: isActive ? 'var(--accent)' : 'var(--bg)',
                  opacity: 0,
                  transform: 'translateY(110%)',
                }}
                aria-current={isActive ? 'page' : undefined}
                onClick={onClose}
              >
                {t(item.label)}
                {item.count && item.count > 0 && (
                  <span className="ml-3 font-mono text-xs uppercase tracking-wider opacity-60">
                    {item.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer row: email + socials */}
        <div className="mobile-menu-footer border-t border-line pt-8" style={{ opacity: 0, borderColor: 'var(--line)' }}>
          <a
            href={`mailto:${siteConfig.email}`}
            className="font-mono text-sm uppercase tracking-wider mb-6 block hover:text-accent transition-colors"
            style={{ color: 'var(--bg)' }}
          >
            {siteConfig.email}
          </a>
          <div className="flex gap-6" role="list" aria-label="Social links">
            {[
              { name: 'GitHub', href: siteConfig.socials.github, icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
              )},
              { name: 'LinkedIn', href: siteConfig.socials.linkedin, icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              )},
              { name: 'LeetCode', href: siteConfig.socials.leetcode, icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm-1-13h2v2h-2zm0 4h2v6h-2z" />
                </svg>
              )},
            ].map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 transition-colors hover:text-accent"
                style={{ color: 'var(--bg)' }}
                aria-label={social.name}
                role="listitem"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}