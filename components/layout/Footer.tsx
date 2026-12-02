'use client';

import { useEffect, useLayoutEffect, useRef, useState, Fragment } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { LiveClock } from '@/components/ui/LiveClock';
import { AvailabilityDot } from '@/components/ui/AvailabilityDot';
import { CookieConsentBanner, CookieSettingsDialog } from '@/components/ui/CookieConsent';
import type { SiteConfig, Service } from '@/lib/schema';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface SocialLink {
  name: string;
  href: string;
  icon: React.ReactNode;
}

interface FooterProps {
  siteConfig: SiteConfig;
  services: Service[];
}

export function Footer({ siteConfig, services }: FooterProps) {
  const reducedMotion = useReducedMotion();
  const pathname = usePathname();
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations();

  const [copied, setCopied] = useState(false);
  const [cookieDialogOpen, setCookieDialogOpen] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<SVGSVGElement>(null);

  const handleCopyEmail = async () => {
    if (!siteConfig?.email) return;
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      console.error('Failed to copy email:', err);
    }
  };

  const handleLocaleSwitch = (newLocale: string) => {
    const currentLocale = pathname.split('/')[1];
    if (currentLocale === newLocale) return;
    const newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
    router.push(newPath);
  };

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !wordmarkRef.current) return;

    const ctx = gsap.context(() => {
      const textEl = wordmarkRef.current?.querySelector('text');
      if (!textEl) return;

      gsap.fromTo(
        textEl,
        { yPercent: 85, scale: 0.92, opacity: 0.2 },
        {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wordmarkRef.current,
            start: 'top 98%',
            end: 'bottom 88%',
            scrub: 0.6,
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const socialLinks: SocialLink[] = [
    {
      name: 'GitHub',
      href: siteConfig?.socials?.github || '#',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      href: siteConfig?.socials?.linkedin || '#',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    {
      name: 'LeetCode',
      href: siteConfig?.socials?.leetcode || '#',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
        </svg>
      ),
    },
  ].filter((s) => s.href !== '#');

  const navLinks = [
    { name: t('navigation.home'), href: '/' },
    { name: t('navigation.work'), href: '/work' },
    { name: t('navigation.services'), href: '/services' },
    { name: t('navigation.insights'), href: '/insights' },
    { name: t('navigation.about'), href: '/about' },
    { name: t('navigation.resume'), href: '/resume' },
    { name: t('navigation.contact'), href: '/contact' },
  ];

  const currentLocale = pathname.split('/')[1] || locale || 'en';

  return (
    <Fragment>
      <footer
        ref={footerRef}
        id="footer"
        className="relative pt-20 pb-10 lg:pt-28 lg:pb-12 border-t overflow-hidden"
        style={{
          backgroundColor: '#0B0605',
          backgroundImage: 'radial-gradient(ellipse 65% 45% at 50% 0%, rgba(255, 90, 54, 0.16), transparent 70%)',
          color: '#FAF5EE',
          borderColor: 'rgba(255, 108, 64, 0.22)',
        }}
        role="contentinfo"
      >
        <div className="container-portfolio relative z-10">
          {/* Contact Header & Email */}
          <div className="mb-14 lg:mb-20">
            <span className="font-mono text-xs uppercase tracking-widest block mb-4" style={{ color: 'var(--accent)' }}>
              {t('footer.contact')}
            </span>

            <div className="flex items-center gap-4 mb-6" style={{ color: '#BFB0A4' }}>
              <AvailabilityDot text={t('footer.availability')} />
            </div>

            <div className="flex items-center gap-4 mb-10 flex-wrap">
              <a
                href={`mailto:${siteConfig?.email}`}
                data-cursor="link"
                className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight transition-colors hover:text-[var(--accent)]"
                style={{ fontFamily: 'var(--font-display)', color: '#FAF5EE' }}
              >
                {siteConfig?.email}
              </a>

              <button
                onClick={handleCopyEmail}
                aria-label={t('footer.copyEmail')}
                data-cursor="link"
                className="px-4 py-2 font-mono text-xs uppercase tracking-wider rounded-full border transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{
                  borderColor: 'rgba(255, 108, 64, 0.35)',
                  backgroundColor: 'rgba(255, 90, 54, 0.08)',
                  color: '#FAF5EE',
                }}
              >
                {copied ? t('footer.copied') : t('footer.copyEmail')}
              </button>
            </div>

            <Link
              href="/contact"
              data-cursor="link"
              className="group relative inline-flex items-center justify-center px-8 py-4 rounded-full font-mono text-sm uppercase tracking-wider overflow-hidden transition-transform duration-300 hover:scale-[1.03] shadow-[0_12px_32px_rgba(255,90,54,0.28)]"
              style={{
                backgroundColor: 'var(--accent)',
                color: '#FFFFFF',
              }}
            >
              <span className="relative z-10">{t('footer.startProject')}</span>
            </Link>
          </div>

          {/* Link Columns: Navigation, Services & Social */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-14 mb-14 lg:mb-20 pt-10 border-t" style={{ borderColor: 'rgba(255, 108, 64, 0.18)' }}>
            <div>
              <h3 className="font-mono text-xs uppercase tracking-widest mb-5" style={{ color: 'var(--accent)' }}>
                Navigation
              </h3>
              <ul className="space-y-3" role="list">
                {navLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      data-cursor="link"
                      className="font-mono text-sm transition-colors hover:text-[var(--accent)]"
                      style={{ color: '#DFD2C8' }}
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-widest mb-5" style={{ color: 'var(--accent)' }}>
                {t('footer.services')}
              </h3>
              <ul className="space-y-3" role="list">
                {services.map((service) => (
                  <li key={service.id}>
                    <Link
                      href={`/services/${service.slug}`}
                      data-cursor="link"
                      className="font-mono text-sm transition-colors hover:text-[var(--accent)]"
                      style={{ color: '#DFD2C8' }}
                    >
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-widest mb-5" style={{ color: 'var(--accent)' }}>
                {t('footer.social')}
              </h3>
              <ul className="space-y-3" role="list">
                {socialLinks.map((social) => (
                  <li key={social.name}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="link"
                      className="group flex items-center gap-3 font-mono text-sm transition-colors hover:text-[var(--accent)]"
                      style={{ color: '#DFD2C8' }}
                      aria-label={social.name}
                    >
                      <span>{social.icon}</span>
                      <span>{social.name}</span>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ml-auto transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5"
                        style={{ color: 'var(--accent)' }}
                        aria-hidden="true"
                      >
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Giant footer wordmark SVG with warm ember gradient */}
          <div className="mb-10 lg:mb-14 overflow-hidden">
            <svg
              ref={wordmarkRef}
              viewBox="0 0 1200 180"
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto max-h-[120px]"
              aria-hidden="true"
              role="img"
            >
              <defs>
                <linearGradient id="footerWordmarkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FF5A36" />
                  <stop offset="50%" stopColor="#FF8E53" />
                  <stop offset="100%" stopColor="#FF5A36" />
                </linearGradient>
              </defs>
              <text
                x="50%"
                y="55%"
                dominantBaseline="middle"
                textAnchor="middle"
                fontFamily="var(--font-display)"
                fontSize="125"
                fontWeight="600"
                fill="url(#footerWordmarkGradient)"
                letterSpacing="0.01em"
              >
                Vatsal Chauhan
              </text>
            </svg>
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t" style={{ borderColor: 'rgba(255, 108, 64, 0.16)' }}>
            <LiveClock
              timeZone={siteConfig?.timezone || 'Asia/Kolkata'}
              city={siteConfig?.location?.split(',')[0] || 'Raipur'}
              country={siteConfig?.location?.split(',')[1]?.trim() || 'India'}
              className="font-mono text-xs"
              style={{ color: '#BFB0A4' }}
            />

            <nav aria-label="Legal links" className="flex items-center gap-5 flex-wrap">
              <Link href="/privacy" data-cursor="link" className="font-mono text-xs hover:text-[var(--accent)] transition-colors" style={{ color: '#BFB0A4' }}>
                {t('footer.privacy')}
              </Link>
              <Link href="/cookies" data-cursor="link" className="font-mono text-xs hover:text-[var(--accent)] transition-colors" style={{ color: '#BFB0A4' }}>
                {t('footer.cookies')}
              </Link>
              <Link href="/terms" data-cursor="link" className="font-mono text-xs hover:text-[var(--accent)] transition-colors" style={{ color: '#BFB0A4' }}>
                {t('footer.terms')}
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" role="group" aria-label={t('footer.localeSwitch')}>
                <NextLink
                  href={pathname.replace(`/${currentLocale}`, '/en')}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLocaleSwitch('en');
                  }}
                  className={`px-3 py-1 rounded-full font-mono text-xs uppercase transition-colors ${
                    currentLocale === 'en' ? 'bg-[var(--accent)] text-white' : 'text-[#BFB0A4] hover:text-white'
                  }`}
                  style={{ border: '1px solid rgba(255, 108, 64, 0.25)' }}
                  data-cursor="link"
                >
                  {t('footer.localeEn')}
                </NextLink>
                <NextLink
                  href={pathname.replace(`/${currentLocale}`, '/hi')}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLocaleSwitch('hi');
                  }}
                  className={`px-3 py-1 rounded-full font-mono text-xs uppercase transition-colors ${
                    currentLocale === 'hi' ? 'bg-[var(--accent)] text-white' : 'text-[#BFB0A4] hover:text-white'
                  }`}
                  style={{ border: '1px solid rgba(255, 108, 64, 0.25)' }}
                  data-cursor="link"
                >
                  {t('footer.localeHi')}
                </NextLink>
              </div>

              <button
                className="px-3.5 py-1 font-mono text-xs uppercase tracking-wider rounded-full transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{
                  border: '1px solid rgba(255, 108, 64, 0.25)',
                  color: '#BFB0A4',
                }}
                data-cursor="link"
                onClick={() => setCookieDialogOpen(true)}
              >
                {t('footer.cookieSettings')}
              </button>
            </div>
          </div>
        </div>
      </footer>

      <CookieConsentBanner
        onAcceptAll={() => {}}
        onRejectAll={() => {}}
        onOpenSettings={() => setCookieDialogOpen(true)}
      />

      <CookieSettingsDialog
        isOpen={cookieDialogOpen}
        onClose={() => setCookieDialogOpen(false)}
        onSave={() => {}}
      />
    </Fragment>
  );
}
