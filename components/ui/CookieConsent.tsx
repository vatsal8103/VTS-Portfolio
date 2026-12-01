'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTranslations } from 'next-intl';
import { getEase } from '@/lib/motion';
import { Link } from '@/lib/i18n';

interface CookieConsentProps {
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onOpenSettings: () => void;
}

export function CookieConsentBanner({ onAcceptAll, onRejectAll, onOpenSettings }: CookieConsentProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations();
  const [show, setShow] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Check if consent has been given
  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      // Small delay to ensure page is loaded
      const timer = setTimeout(() => {
        setShow(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Entry animation
  useEffect(() => {
    if (!show || reducedMotion || !bannerRef.current || !contentRef.current) return;

    const ctx = gsap.context(() => {
      gsap.set(bannerRef.current, { y: 100, opacity: 0 });
      gsap.set(contentRef.current, { x: 30, opacity: 0 });

      gsap.to(bannerRef.current, {
        y: 0,
        opacity: 1,
        duration: 0.6,
        ease: getEase('outExpo', false),
      });

      gsap.to(contentRef.current, {
        x: 0,
        opacity: 1,
        duration: 0.6,
        delay: 0.1,
        ease: getEase('outExpo', false),
      });
    }, bannerRef);

    return () => ctx.revert();
  }, [show, reducedMotion]);

  if (!show) return null;

  const handleAcceptAll = () => {
    localStorage.setItem('cookie-consent', JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: Date.now(),
    }));
    onAcceptAll();
    closeBanner();
  };

  const handleRejectAll = () => {
    localStorage.setItem('cookie-consent', JSON.stringify({
      necessary: true,
      analytics: false,
      marketing: false,
      timestamp: Date.now(),
    }));
    onRejectAll();
    closeBanner();
  };

  const closeBanner = () => {
    if (reducedMotion || !bannerRef.current) {
      setShow(false);
      return;
    }

    gsap.to(bannerRef.current, {
      y: 100,
      opacity: 0,
      duration: 0.4,
      ease: getEase('outExpo', false),
      onComplete: () => setShow(false),
    });
  };

  return (
    <div
      ref={bannerRef}
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-50"
      style={{
        opacity: 0,
        pointerEvents: show ? 'auto' : 'none',
      }}
      role="dialog"
      aria-label={t('cookies.bannerTitle') || 'Cookie Consent'}
      aria-describedby="cookie-consent-description"
    >
      <div
        ref={contentRef}
        className="relative p-4 sm:p-5 rounded-[18px] shadow-2xl surface-tinted backdrop-blur-md"
        style={{
          boxShadow: '0 20px 45px -15px rgba(0, 0, 0, 0.5)',
        }}
      >
        <p id="cookie-consent-description" className="text-xs sm:text-sm leading-relaxed mb-3.5" style={{ color: 'var(--ink-2)' }}>
          {t('cookies.bannerText') || 'This site uses essential storage to save your theme and language preferences.'}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleAcceptAll}
            data-cursor="link"
            className="flex-1 px-4 py-2 rounded-full font-mono text-[11px] uppercase tracking-wider transition-transform hover:scale-[1.02]"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
            }}
          >
            {t('cookies.acceptAll') || 'Accept'}
          </button>

          <button
            onClick={handleRejectAll}
            data-cursor="link"
            className="px-4 py-2 rounded-full font-mono text-[11px] uppercase tracking-wider transition-colors hover:border-[var(--accent)]"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--ink)',
              border: '1px solid var(--line)',
            }}
          >
            {t('cookies.rejectAll') || 'Decline'}
          </button>

          <button
            onClick={onOpenSettings}
            data-cursor="link"
            className="px-3.5 py-2 rounded-full font-mono text-[11px] uppercase tracking-wider transition-colors hover:text-[var(--accent)]"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--ink-2)',
              border: '1px solid var(--line)',
            }}
          >
            {t('cookies.settings') || 'Preferences'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface CookieSettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (preferences: { necessary: boolean; analytics: boolean; marketing: boolean }) => void;
}

export function CookieSettingsDialog({ isOpen, onClose, onSave }: CookieSettingsDialogProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations();
  const dialogRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [preferences, setPreferences] = useState<{ necessary: boolean; analytics: boolean; marketing: boolean }>({
    necessary: true,
    analytics: false,
    marketing: false,
  });

  // Load saved preferences
  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (consent) {
      try {
        const parsed = JSON.parse(consent);
        setPreferences({
          necessary: parsed.necessary ?? true,
          analytics: parsed.analytics ?? false,
          marketing: parsed.marketing ?? false,
        });
      } catch {
        // Use defaults
      }
    }
  }, []);

  // Entry/exit animations
  useEffect(() => {
    if (!dialogRef.current || !contentRef.current) return;

    if (isOpen) {
      if (reducedMotion) return;

      const ctx = gsap.context(() => {
        gsap.set(dialogRef.current, { opacity: 0 });
        gsap.set(contentRef.current, { y: 30, opacity: 0, scale: 0.95 });

        gsap.to(dialogRef.current, {
          opacity: 1,
          duration: 0.3,
          ease: getEase('soft', false),
        });

        gsap.to(contentRef.current, {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.4,
          delay: 0.05,
          ease: getEase('outExpo', false),
        });
      }, dialogRef);

      return () => ctx.revert();
    }
  }, [isOpen, reducedMotion]);

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  const togglePreference = (key: 'analytics' | 'marketing') => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    const consent = {
      necessary: true,
      analytics: preferences.analytics,
      marketing: preferences.marketing,
      timestamp: Date.now(),
    };
    localStorage.setItem('cookie-consent', JSON.stringify(consent));
    onSave(preferences);
    onClose();
  };

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleOverlayClick}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-settings-title"
      style={{ opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? 'auto' : 'none' }}
    >
      {/* Overlay */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        ref={contentRef}
        className="relative w-full max-w-md rounded-[24px] overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-2)',
          border: '1px solid var(--line)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          y: isOpen ? 0 : 30,
          opacity: isOpen ? 1 : 0,
          transform: isOpen ? 'scale(1)' : 'scale(0.95)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: 'var(--line)' }}>
          <h2 id="cookie-settings-title" className="text-h4 font-medium" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
            {t('cookies.settingsTitle') || 'Cookie Settings'}
          </h2>
          <button
            onClick={onClose}
            data-cursor="link"
            className="w-10 h-10 rounded-full flex items-center justify-center transition-colors"
            style={{ color: 'var(--ink-2)', backgroundColor: 'transparent' }}
            aria-label={t('common.close') || 'Close'}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-8 max-h-[60vh] overflow-y-auto">
          {/* Necessary - always on */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {t('cookies.necessary') || 'Necessary'}
            </h3>
            <p className="text-sm" style={{ color: 'var(--ink-3)' }}>
              {t('cookies.necessaryDesc') || 'Required for the website to function properly. Cannot be disabled.'}
            </p>
            <label className="flex items-center justify-between cursor-not-allowed opacity-50">
              <span className="font-medium" style={{ color: 'var(--ink)' }}>
                {t('cookies.necessary') || 'Necessary'}
              </span>
              <input
                type="checkbox"
                checked={true}
                disabled
                className="w-5 h-5 rounded border-2 accent-accent"
                style={{ borderColor: 'var(--line)' }}
              />
            </label>
          </div>

          {/* Analytics */}
          <div className="space-y-3 border-t pt-6" style={{ borderColor: 'var(--line)' }}>
            <h3 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {t('cookies.analytics') || 'Analytics'}
            </h3>
            <p className="text-sm" style={{ color: 'var(--ink-3)' }}>
              {t('cookies.analyticsDesc') || 'Help us understand how visitors interact with the website. These cookies collect anonymous data.'}
            </p>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium" style={{ color: 'var(--ink)' }}>
                {t('cookies.analytics') || 'Analytics'}
              </span>
              <input
                type="checkbox"
                checked={preferences.analytics}
                onChange={() => togglePreference('analytics')}
                className="w-5 h-5 rounded border-2 accent-accent transition-all"
                style={{ borderColor: 'var(--line)' }}
              />
            </label>
          </div>

          {/* Marketing */}
          <div className="space-y-3 border-t pt-6" style={{ borderColor: 'var(--line)' }}>
            <h3 className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {t('cookies.marketing') || 'Marketing'}
            </h3>
            <p className="text-sm" style={{ color: 'var(--ink-3)' }}>
              {t('cookies.marketingDesc') || 'Used to deliver personalized advertisements and track marketing campaign performance.'}
            </p>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium" style={{ color: 'var(--ink)' }}>
                {t('cookies.marketing') || 'Marketing'}
              </span>
              <input
                type="checkbox"
                checked={preferences.marketing}
                onChange={() => togglePreference('marketing')}
                className="w-5 h-5 rounded border-2 accent-accent transition-all"
                style={{ borderColor: 'var(--line)' }}
              />
            </label>
          </div>

          {/* Privacy policy link */}
          <div className="border-t pt-6" style={{ borderColor: 'var(--line)' }}>
            <p className="text-sm" style={{ color: 'var(--ink-3)' }}>
              {t('cookies.privacyNote') || 'Read our '}
              <Link
                href="/privacy"
                className="underline hover:text-accent transition-colors"
                style={{ color: 'var(--ink-2)' }}
              >
                {t('cookies.privacyPolicy') || 'Privacy Policy'}
              </Link>
              {t('cookies.privacyNote2') || ' for more information.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t" style={{ borderColor: 'var(--line)' }}>
          <button
            onClick={onClose}
            data-cursor="link"
            className="px-6 py-2.5 rounded-full font-mono text-sm uppercase tracking-wider transition-all"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--ink-2)',
              border: '2px solid var(--line)',
            }}
          >
            {t('common.cancel') || 'Cancel'}
          </button>
          <button
            onClick={handleSave}
            data-cursor="link"
            className="px-6 py-2.5 rounded-full font-mono text-sm uppercase tracking-wider transition-all"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
              border: '2px solid var(--accent)',
            }}
          >
            {t('cookies.savePreferences') || 'Save Preferences'}
          </button>
        </div>
      </div>
    </div>
  );
}