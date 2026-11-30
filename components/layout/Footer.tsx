'use client';

import { useEffect, useRef, useState, useCallback, Fragment } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { gsap } from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { getEase } from '@/lib/motion';
import { LiveClock } from '@/components/ui/LiveClock';
import { AvailabilityDot } from '@/components/ui/AvailabilityDot';
import { CookieConsentBanner, CookieSettingsDialog } from '@/components/ui/CookieConsent';
import type { SiteConfig, Service } from '@/lib/schema';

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
  const router = useRouter();
  const t = useTranslations();

  const [copied, setCopied] = useState(false);
  const [nowPlaying, setNowPlaying] = useState<{
    isPlaying: boolean;
    trackName: string;
    artistName: string;
    albumArt: string;
    trackUrl: string;
  } | null>(null);
  const [reading, setReading] = useState<{
    title: string;
    author: string;
  } | null>({
    title: 'Atomic Habits',
    author: 'James Clear',
  });
  const [cookieDialogOpen, setCookieDialogOpen] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<SVGSVGElement>(null);
  const emailLettersRef = useRef<HTMLSpanElement[]>([]);
  const projectButtonRef = useRef<HTMLAnchorElement>(null);
  const circleRef = useRef<HTMLSpanElement>(null);

  // Fetch now playing data (Stage 12 - will fallback for now)
  useEffect(() => {
    const fetchNowPlaying = async () => {
      try {
        const res = await fetch('/api/now-playing');
        if (res.ok) {
          const data = await res.json();
          setNowPlaying(data);
        }
      } catch {
        // Fallback data
        setNowPlaying({
          isPlaying: false,
          trackName: 'Midnight City',
          artistName: 'M83',
          albumArt: '/media/album-art/placeholder.jpg',
          trackUrl: 'https://open.spotify.com/track/placeholder',
        });
      }
    };
    fetchNowPlaying();
  }, []);

  // Copy email to clipboard
  const handleCopyEmail = async () => {
    if (!siteConfig?.email) return;
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error('Failed to copy email:', err);
    }
  };

  // Locale switch
  const handleLocaleSwitch = (newLocale: string) => {
    const currentLocale = pathname.split('/')[1];
    if (currentLocale === newLocale) return;
    const newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
    router.push(newPath);
  };

  // Wordmark entry animation
  useEffect(() => {
    if (reducedMotion) return;
    if (!wordmarkRef.current) return;

    const ctx = gsap.context(() => {
      const letters = wordmarkRef.current?.querySelectorAll('text, path, g[id*="letter"]');
      if (!letters || letters.length === 0) return;

      gsap.set(letters, { yPercent: 100 });

      gsap.to(letters, {
        yPercent: 0,
        duration: 1.1,
        stagger: 0.04,
        ease: getEase('outExpo', false),
      });
    }, wordmarkRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Email letter-by-letter text-roll on hover
  useEffect(() => {
    if (reducedMotion) return;

    const emailLink = footerRef.current?.querySelector('[data-email-link]');
    if (!emailLink) return;

    const letters = emailLink.querySelectorAll('[data-email-letter]');
    if (letters.length === 0) return;

    const handleMouseEnter = () => {
      gsap.to(letters, {
        yPercent: -100,
        duration: 0.4,
        stagger: 0.015,
        ease: getEase('soft', false),
      });
    };

    const handleMouseLeave = () => {
      gsap.to(letters, {
        yPercent: 0,
        duration: 0.4,
        stagger: 0.015,
        ease: getEase('soft', false),
      });
    };

    emailLink.addEventListener('mouseenter', handleMouseEnter);
    emailLink.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      emailLink.removeEventListener('mouseenter', handleMouseEnter);
      emailLink.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [reducedMotion]);

  // Project button hover - circle expansion from pointer entry
  useEffect(() => {
    if (reducedMotion) return;
    if (!projectButtonRef.current || !circleRef.current) return;

    const button = projectButtonRef.current;
    const circle = circleRef.current;

    const handleMouseEnter = (e: React.MouseEvent<HTMLAnchorElement>) => {
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      gsap.set(circle, {
        x: x - circle.offsetWidth / 2,
        y: y - circle.offsetHeight / 2,
        scale: 0,
      });

      gsap.to(circle, {
        scale: 1,
        duration: 0.5,
        ease: getEase('soft', false),
      });

      gsap.to(button, {
        color: 'var(--accent)',
        duration: 0.3,
        ease: getEase('soft', false),
      });
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLAnchorElement>) => {
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      gsap.to(circle, {
        scale: 0,
        x: x - circle.offsetWidth / 2,
        y: y - circle.offsetHeight / 2,
        duration: 0.5,
        ease: getEase('soft', false),
      });

      gsap.to(button, {
        color: 'var(--accent-ink)',
        duration: 0.3,
        ease: getEase('soft', false),
      });
    };

    const handleMouseEnterNative = (e: MouseEvent) => handleMouseEnter(e as unknown as React.MouseEvent<HTMLAnchorElement>);
    const handleMouseLeaveNative = (e: MouseEvent) => handleMouseLeave(e as unknown as React.MouseEvent<HTMLAnchorElement>);

    button.addEventListener('mouseenter', handleMouseEnterNative);
    button.addEventListener('mouseleave', handleMouseLeaveNative);

    return () => {
      button.removeEventListener('mouseenter', handleMouseEnterNative);
      button.removeEventListener('mouseleave', handleMouseLeaveNative);
    };
  }, [reducedMotion]);

  // Social link arrow hover
  useEffect(() => {
    if (reducedMotion) return;

    const socialLinks = footerRef.current?.querySelectorAll('[data-social-link]');
    if (!socialLinks) return;

    socialLinks.forEach((link: Element) => {
      const arrow = link.querySelector('[data-social-arrow]');
      if (!arrow) return;

      const handleMouseEnter = () => {
        gsap.to(arrow, {
          rotation: 45,
          x: 4,
          duration: 0.3,
          ease: getEase('soft', false),
        });
      };

      const handleMouseLeave = () => {
        gsap.to(arrow, {
          rotation: 0,
          x: 0,
          duration: 0.3,
          ease: getEase('soft', false),
        });
      };

      link.addEventListener('mouseenter', handleMouseEnter);
      link.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        link.removeEventListener('mouseenter', handleMouseEnter);
        link.removeEventListener('mouseleave', handleMouseLeave);
      };
    });
  }, [reducedMotion]);

  // Equalizer animation for now playing
  useEffect(() => {
    if (reducedMotion) return;

    const equalizerBars = footerRef.current?.querySelectorAll('[data-equalizer-bar]');
    if (!equalizerBars || equalizerBars.length === 0) return;

    const ctx = gsap.context(() => {
      if (nowPlaying?.isPlaying) {
        gsap.to(equalizerBars, {
          scaleY: (i) => 0.3 + Math.random() * 0.7,
          duration: 0.15,
          stagger: 0.05,
          repeat: -1,
          yoyo: true,
          ease: 'none',
        });
      } else {
        gsap.killTweensOf(equalizerBars);
        gsap.set(equalizerBars, { scaleY: 0.1 });
      }
    }, footerRef);

    return () => ctx.revert();
  }, [nowPlaying?.isPlaying, reducedMotion]);

  // Pause equalizer when document is hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && nowPlaying?.isPlaying) {
        const equalizerBars = footerRef.current?.querySelectorAll('[data-equalizer-bar]');
        if (equalizerBars) {
          gsap.killTweensOf(equalizerBars);
          gsap.set(equalizerBars, { scaleY: 0.1 });
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [nowPlaying?.isPlaying]);

  // Social links from site config
  const socialLinks: SocialLink[] = [
    {
      name: 'GitHub',
      href: siteConfig?.socials?.github || '#',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      href: siteConfig?.socials?.linkedin || '#',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    {
      name: 'LeetCode',
      href: siteConfig?.socials?.leetcode || '#',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm-1-13h2v2h-2zm0 4h2v6h-2z" />
        </svg>
      ),
    },
  ].filter((s) => s.href !== '#');

  // Current locale
  const currentLocale = pathname.split('/')[1] || 'en';
  const secondLocale = currentLocale === 'en' ? 'hi' : 'en';

  return (
    <Fragment>
      <footer
        ref={footerRef}
        id="contact"
        style={{
          backgroundColor: 'var(--ink)',
          color: 'var(--bg)',
        }}
        role="contentinfo"
      >
      <div className="container-portfolio">
        {/* Contact Section */}
        <div className="mb-16 lg:mb-24">
          {/* Eyebrow */}
          <span className="font-mono text-xs uppercase tracking-wider block mb-4" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
            {t('footer.contact')}
          </span>

          {/* Availability line with pulsing dot */}
          <div className="flex items-center gap-4 mb-8" style={{ color: 'var(--bg-2)' }}>
            <AvailabilityDot text={t('footer.availability')} />
          </div>

          {/* Big email link */}
          <div className="flex items-center gap-4 mb-12 flex-wrap">
            <Link
              href={`mailto:${siteConfig?.email}`}
              data-cursor="link"
              data-email-link
              className="relative group"
              style={{ textDecoration: 'none' }}
            >
              <span style={{ fontSize: 'var(--fs-hero)', fontWeight: 400, lineHeight: 1.1, fontFamily: 'var(--font-display)', color: 'var(--bg)' }}>
                {siteConfig?.email?.split('').map((char, index) => (
                  <span
                    key={index}
                    data-email-letter
                    className="inline-block transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ display: 'inline-block', transformOrigin: 'bottom' }}
                  >
                    {char === ' ' ? ' ' : char}
                  </span>
                ))}
              </span>
              {/* Thick accent underline that draws on hover */}
              <span
                className="absolute bottom-0 left-0 h-[4px] bg-accent origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: 'scaleX(0)', transformOrigin: 'left' }}
              />
            </Link>

            {/* Copy email button */}
            <button
              onClick={handleCopyEmail}
              aria-label={t('footer.copyEmail')}
              data-cursor="link"
              className="relative px-4 py-2 font-mono text-xs uppercase tracking-wider whitespace-nowrap"
              style={{
                backgroundColor: 'transparent',
                border: '1px solid var(--line)',
                borderRadius: '9999px',
                color: 'var(--bg-2)',
                cursor: 'pointer',
                transition: 'border-color 0.3s, color 0.3s',
                fontFamily: 'var(--font-mono)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent)';
                e.currentTarget.style.color = 'var(--accent)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--line)';
                e.currentTarget.style.color = 'var(--bg-2)';
              }}
            >
              <span className="relative overflow-hidden inline-block" style={{ minWidth: '80px' }}>
                <span
                  className={`block transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${copied ? 'translate-y-[-100%]' : ''}`}
                >
                  {t('footer.copyEmail')}
                </span>
                <span
                  className={`absolute top-full left-0 block transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${copied ? 'translate-y-[-100%]' : 'translate-y-[100%]'}`}
                >
                  {t('footer.copied')}
                </span>
              </span>
            </button>
          </div>

          {/* Start a project button */}
          <Link
            ref={projectButtonRef}
            href="/contact"
            data-cursor="link"
            className="relative inline-flex items-center justify-center overflow-hidden"
            style={{
              height: '64px',
              padding: '0 32px',
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
              borderRadius: '9999px',
              fontWeight: 500,
              fontSize: '1rem',
              textDecoration: 'none',
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
              position: 'relative',
              zIndex: 1,
            }}
          >
            {/* Expanding circle from pointer entry point */}
            <span
              ref={circleRef}
              className="absolute inset-0 rounded-full"
              style={{
                backgroundColor: 'var(--bg)',
                transformOrigin: 'center',
                pointerEvents: 'none',
              }}
            />
            <span className="relative z-[1]">
              {t('footer.startProject')}
            </span>
          </Link>
        </div>

        {/* Link Columns: Services & Social */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 mb-16 lg:mb-24">
          {/* Services Column */}
          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider mb-6" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {t('footer.services')}
            </h3>
            <ul className="space-y-4" role="list">
              {services.map((service: Service) => (
                <li key={service.id}>
                  <Link
                    href={`/services/${service.slug}`}
                    data-cursor="link"
                    className="font-mono text-base transition-colors hover:text-accent"
                    style={{ color: 'var(--bg-2)', fontFamily: 'var(--font-mono)' }}
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Column */}
          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider mb-6" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {t('footer.social')}
            </h3>
            <ul className="space-y-4" role="list">
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="link"
                    data-social-link
                    className="flex items-center gap-3 font-mono text-base transition-colors hover:text-accent"
                    style={{ color: 'var(--bg-2)', fontFamily: 'var(--font-mono)' }}
                    aria-label={social.name}
                  >
                    <span className="flex-shrink-0" style={{ color: 'var(--bg-2)' }}>
                      {social.icon}
                    </span>
                    {social.name}
                    <svg
                      data-social-arrow
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="ml-auto transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      style={{ color: 'var(--accent)', transformOrigin: 'center' }}
                      aria-hidden="true"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Listening & Reading Block */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16 lg:mb-24">
          {/* Now Playing */}
          <div className="relative p-6" style={{ backgroundColor: 'var(--bg-2)', borderRadius: '16px' }}>
            <span className="font-mono text-xs uppercase tracking-wider block mb-4" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {nowPlaying?.isPlaying ? t('footer.nowPlaying') : t('footer.lastPlayed')}
            </span>

            {nowPlaying ? (
              <a
                href={nowPlaying.trackUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="link"
                className="flex items-center gap-4 group"
              >
                {/* Album art */}
                <div className="relative flex-shrink-0 w-[56px] h-[56px] rounded-[8px] overflow-hidden" style={{ backgroundColor: 'var(--ink)' }}>
                  <img
                    src={nowPlaying.albumArt}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>

                {/* Track info */}
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm truncate" style={{ color: 'var(--bg)', fontFamily: 'var(--font-display)' }}>
                    {nowPlaying.trackName}
                  </p>
                  <p className="font-mono text-xs truncate" style={{ color: 'var(--bg-2)', fontFamily: 'var(--font-mono)' }}>
                    {nowPlaying.artistName}
                  </p>
                </div>

                {/* Equalizer */}
                <div className="flex items-end gap-1 h-8" aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      data-equalizer-bar
                      className="w-1 rounded-t"
                      style={{
                        height: '20%',
                        backgroundColor: 'var(--accent)',
                        transformOrigin: 'bottom',
                        transform: 'scaleY(0.1)',
                      }}
                    />
                  ))}
                </div>
              </a>
            ) : (
              <p className="text-body" style={{ color: 'var(--bg-2)' }}>
                {t('nowPlaying.nothingPlaying')}
              </p>
            )}
          </div>

          {/* Reading */}
          <div className="relative p-6" style={{ backgroundColor: 'var(--bg-2)', borderRadius: '16px' }}>
            <span className="font-mono text-xs uppercase tracking-wider block mb-4" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {t('footer.reading')}
            </span>

            {reading ? (
              <div>
                <p className="font-medium text-sm mb-1" style={{ color: 'var(--bg)', fontFamily: 'var(--font-display)' }}>
                  {reading.title}
                </p>
                <p className="font-mono text-xs mb-4" style={{ color: 'var(--bg-2)', fontFamily: 'var(--font-mono)' }}>
                  {reading.author}
                </p>
                <span className="font-mono text-xs uppercase tracking-wider px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', fontFamily: 'var(--font-mono)' }}>
                  {t('footer.reading')}
                </span>
              </div>
            ) : (
              <p className="text-body" style={{ color: 'var(--bg-2)' }}>
                No current reading
              </p>
            )}
          </div>
        </div>

        {/* Giant footer wordmark SVG */}
        <div className="mb-12 lg:mb-16 overflow-hidden">
          <svg
            ref={wordmarkRef}
            viewBox="0 0 1200 200"
            preserveAspectRatio="none"
            className="w-full h-auto max-h-[120px]"
            aria-hidden="true"
            role="img"
          >
            <defs>
              <linearGradient id="wordmarkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--accent)" />
                <stop offset="100%" stopColor="var(--accent)" />
              </linearGradient>
            </defs>
            <text
              x="50%"
              y="50%"
              dominantBaseline="middle"
              textAnchor="middle"
              fontFamily="var(--font-display)"
              fontSize="120"
              fontWeight="600"
              fill="url(#wordmarkGradient)"
              letterSpacing="0.02em"
            >
              Vatsal Chauhan
            </text>
          </svg>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t" style={{ borderColor: 'var(--line)' }}>
          {/* Live clock */}
          <LiveClock
            timeZone={siteConfig?.timezone || 'UTC'}
            city={siteConfig?.location?.split(',')[0] || 'City'}
            country={siteConfig?.location?.split(',')[1]?.trim() || 'Country'}
            className="font-mono text-xs"
            style={{ fontFamily: 'var(--font-mono)', color: 'var(--bg-2)' }}
          />

          {/* Copyright */}
          <p className="font-mono text-xs" style={{ fontFamily: 'var(--font-mono)', color: 'var(--bg-2)' }}>
            © {new Date().getFullYear()} {siteConfig?.name || 'Vatsal Chauhan'}
          </p>

          {/* Legal links */}
          <nav aria-label="Legal links" className="flex items-center gap-4 flex-wrap">
            <Link
              href="/privacy"
              data-cursor="link"
              className="font-mono text-xs hover:text-accent transition-colors"
              style={{ fontFamily: 'var(--font-mono)', color: 'var(--bg-2)' }}
            >
              {t('footer.privacy')}
            </Link>
            <Link
              href="/cookies"
              data-cursor="link"
              className="font-mono text-xs hover:text-accent transition-colors"
              style={{ fontFamily: 'var(--font-mono)', color: 'var(--bg-2)' }}
            >
              {t('footer.cookies')}
            </Link>
            <Link
              href="/terms"
              data-cursor="link"
              className="font-mono text-xs hover:text-accent transition-colors"
              style={{ fontFamily: 'var(--font-mono)', color: 'var(--bg-2)' }}
            >
              {t('footer.terms')}
            </Link>
          </nav>

          {/* Locale switch & Cookie settings */}
          <div className="flex items-center gap-4">
            {/* Locale switch */}
            <div className="flex items-center gap-2" role="group" aria-label={t('footer.localeSwitch')}>
              <span className="font-mono text-xs" style={{ fontFamily: 'var(--font-mono)', color: 'var(--bg-2)' }}>
                {t('footer.localeSwitch')}
              </span>
              <button
                onClick={() => handleLocaleSwitch('en')}
                className={`px-3 py-1.5 rounded-full font-mono text-xs uppercase transition-all ${currentLocale === 'en' ? 'bg-accent text-accent-ink' : 'bg-bg text-bg-2 hover:bg-bg-2'}`}
                style={{ fontFamily: 'var(--font-mono)', border: '1px solid var(--line)' }}
                data-cursor="link"
              >
                {t('footer.localeEn')}
              </button>
              <button
                onClick={() => handleLocaleSwitch('hi')}
                className={`px-3 py-1.5 rounded-full font-mono text-xs uppercase transition-all ${currentLocale === 'hi' ? 'bg-accent text-accent-ink' : 'bg-bg text-bg-2 hover:bg-bg-2'}`}
                style={{ fontFamily: 'var(--font-mono)', border: '1px solid var(--line)' }}
                data-cursor="link"
              >
                {t('footer.localeHi')}
              </button>
            </div>

            {/* Cookie settings button */}
            <button
              className="px-4 py-2 font-mono text-xs uppercase tracking-wider rounded-full transition-colors"
              style={{
                fontFamily: 'var(--font-mono)',
                backgroundColor: 'transparent',
                border: '1px solid var(--line)',
                color: 'var(--bg-2)',
                cursor: 'pointer',
              }}
              data-cursor="link"
              onClick={() => setCookieDialogOpen(true)}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent)';
                e.currentTarget.style.color = 'var(--accent)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--line)';
                e.currentTarget.style.color = 'var(--bg-2)';
              }}
            >
              {t('footer.cookieSettings')}
            </button>
          </div>
        </div>
      </div>
    </footer>

      {/* Cookie Consent Banner */}
      <CookieConsentBanner
        onAcceptAll={() => {
          // Analytics/marketing scripts would be initialized here
          console.log('Analytics & Marketing cookies accepted');
        }}
        onRejectAll={() => {
          // Ensure analytics/marketing are disabled
          console.log('Analytics & Marketing cookies rejected');
        }}
        onOpenSettings={() => setCookieDialogOpen(true)}
      />

      {/* Cookie Settings Dialog */}
      <CookieSettingsDialog
        isOpen={cookieDialogOpen}
        onClose={() => setCookieDialogOpen(false)}
        onSave={(preferences) => {
          // Initialize/disable analytics & marketing scripts based on preferences
          if (preferences.analytics) {
            console.log('Analytics enabled');
            // Initialize analytics (e.g., Plausible, GA)
          } else {
            console.log('Analytics disabled');
            // Disable analytics
          }
          if (preferences.marketing) {
            console.log('Marketing enabled');
            // Initialize marketing pixels
          } else {
            console.log('Marketing disabled');
            // Disable marketing
          }
        }}
      />
    </Fragment>
  );
}