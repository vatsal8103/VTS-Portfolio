'use client';

import { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { SiteConfig } from '@/lib/schema';

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function ContactForm({ siteConfig }: { siteConfig: SiteConfig }) {
  const t = useTranslations();
  const reducedMotion = useReducedMotion();
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const validateForm = (): boolean => {
    const newErrors: ContactFormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = t('contact.errors.nameRequired');
    } else if (formData.name.trim().length < 2) {
      newErrors.name = t('contact.errors.nameMinLength');
    }

    if (!formData.email.trim()) {
      newErrors.email = t('contact.errors.emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t('contact.errors.emailInvalid');
    }

    if (!formData.subject.trim()) {
      newErrors.subject = t('contact.errors.subjectRequired');
    } else if (formData.subject.trim().length < 5) {
      newErrors.subject = t('contact.errors.subjectMinLength');
    }

    if (!formData.message.trim()) {
      newErrors.message = t('contact.errors.messageRequired');
    } else if (formData.message.trim().length < 20) {
      newErrors.message = t('contact.errors.messageMinLength');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus('success');
        setSubmitMessage(t('contact.successMessage'));
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setSubmitStatus('error');
        setSubmitMessage(data.error || t('contact.errorMessage'));
      }
    } catch {
      setSubmitStatus('error');
      setSubmitMessage(t('contact.errorMessage'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof ContactFormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Name Field */}
      <div className="relative">
        <label htmlFor="name" className="absolute top-0 left-0 text-sm font-mono uppercase tracking-wider transition-all duration-300 pointer-events-none"
          style={{
            color: formData.name || errors.name ? 'var(--accent)' : 'var(--ink-2)',
            transform: formData.name || errors.name ? 'translateY(-1.75rem) scale(0.75)' : 'translateY(0)',
            transformOrigin: 'left top',
          }}>
          {t('contact.formFields.name')}
          <span className="text-accent" aria-hidden="true">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          onBlur={validateForm}
          className="w-full px-4 py-3.5 font-mono text-sm bg-transparent border rounded-[8px] transition-all duration-300 placeholder-transparent"
          style={{
            borderColor: errors.name ? 'var(--accent)' : formData.name ? 'var(--accent)' : 'var(--line)',
            color: 'var(--ink)',
            backgroundColor: 'var(--bg-2)',
            fontFamily: 'var(--font-mono)',
          }}
          placeholder=" "
          aria-invalid={errors.name ? 'true' : 'false'}
          aria-describedby={errors.name ? 'name-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.name && (
          <p id="name-error" className="mt-1.5 text-sm font-mono" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
            {errors.name}
          </p>
        )}
      </div>

      {/* Email Field */}
      <div className="relative">
        <label htmlFor="email" className="absolute top-0 left-0 text-sm font-mono uppercase tracking-wider transition-all duration-300 pointer-events-none"
          style={{
            color: formData.email || errors.email ? 'var(--accent)' : 'var(--ink-2)',
            transform: formData.email || errors.email ? 'translateY(-1.75rem) scale(0.75)' : 'translateY(0)',
            transformOrigin: 'left top',
          }}>
          {t('contact.formFields.email')}
          <span className="text-accent" aria-hidden="true">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          onBlur={validateForm}
          className="w-full px-4 py-3.5 font-mono text-sm bg-transparent border rounded-[8px] transition-all duration-300 placeholder-transparent"
          style={{
            borderColor: errors.email ? 'var(--accent)' : formData.email ? 'var(--accent)' : 'var(--line)',
            color: 'var(--ink)',
            backgroundColor: 'var(--bg-2)',
            fontFamily: 'var(--font-mono)',
          }}
          placeholder=" "
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby={errors.email ? 'email-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.email && (
          <p id="email-error" className="mt-1.5 text-sm font-mono" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
            {errors.email}
          </p>
        )}
      </div>

      {/* Subject Field */}
      <div className="relative">
        <label htmlFor="subject" className="absolute top-0 left-0 text-sm font-mono uppercase tracking-wider transition-all duration-300 pointer-events-none"
          style={{
            color: formData.subject || errors.subject ? 'var(--accent)' : 'var(--ink-2)',
            transform: formData.subject || errors.subject ? 'translateY(-1.75rem) scale(0.75)' : 'translateY(0)',
            transformOrigin: 'left top',
          }}>
          {t('contact.formFields.subject')}
          <span className="text-accent" aria-hidden="true">*</span>
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          onBlur={validateForm}
          className="w-full px-4 py-3.5 font-mono text-sm bg-transparent border rounded-[8px] transition-all duration-300 placeholder-transparent"
          style={{
            borderColor: errors.subject ? 'var(--accent)' : formData.subject ? 'var(--accent)' : 'var(--line)',
            color: 'var(--ink)',
            backgroundColor: 'var(--bg-2)',
            fontFamily: 'var(--font-mono)',
          }}
          placeholder=" "
          aria-invalid={errors.subject ? 'true' : 'false'}
          aria-describedby={errors.subject ? 'subject-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.subject && (
          <p id="subject-error" className="mt-1.5 text-sm font-mono" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
            {errors.subject}
          </p>
        )}
      </div>

      {/* Message Field */}
      <div className="relative">
        <label htmlFor="message" className="absolute top-0 left-0 text-sm font-mono uppercase tracking-wider transition-all duration-300 pointer-events-none"
          style={{
            color: formData.message || errors.message ? 'var(--accent)' : 'var(--ink-2)',
            transform: formData.message || errors.message ? 'translateY(-1.75rem) scale(0.75)' : 'translateY(0)',
            transformOrigin: 'left top',
          }}>
          {t('contact.formFields.message')}
          <span className="text-accent" aria-hidden="true">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          onBlur={validateForm}
          rows={6}
          className="w-full px-4 py-3.5 font-mono text-sm bg-transparent border rounded-[8px] transition-all duration-300 placeholder-transparent resize-none"
          style={{
            borderColor: errors.message ? 'var(--accent)' : formData.message ? 'var(--accent)' : 'var(--line)',
            color: 'var(--ink)',
            backgroundColor: 'var(--bg-2)',
            fontFamily: 'var(--font-mono)',
            lineHeight: 1.6,
          }}
          placeholder=" "
          aria-invalid={errors.message ? 'true' : 'false'}
          aria-describedby={errors.message ? 'message-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.message && (
          <p id="message-error" className="mt-1.5 text-sm font-mono" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
            {errors.message}
          </p>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="relative w-full sm:w-auto px-8 py-4 font-mono text-sm uppercase tracking-wider rounded-pill overflow-hidden transition-all duration-300"
        style={{
          backgroundColor: isSubmitting ? 'var(--ink-2)' : 'var(--accent)',
          color: isSubmitting ? 'var(--bg-2)' : 'var(--accent-ink)',
          border: '2px solid var(--accent)',
          fontFamily: 'var(--font-mono)',
          cursor: isSubmitting ? 'not-allowed' : 'pointer',
        }}
        data-cursor="link"
      >
        <span className="relative flex items-center justify-center gap-2 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: isSubmitting ? 'translateY(-100%)' : 'translateY(0)',
          }}>
          {isSubmitting ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>{t('contact.sending')}</span>
            </>
          ) : (
            <>
              <span>{t('contact.formSubmit')}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </>
          )}
        </span>
      </button>

      {/* Status Message */}
      {(submitStatus === 'success' || submitStatus === 'error') && (
        <div
          className="mt-6 p-4 rounded-[8px] font-mono text-sm"
          style={{
            backgroundColor: submitStatus === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${submitStatus === 'success' ? 'var(--success)' : 'var(--error)'}`,
            color: submitStatus === 'success' ? 'var(--success)' : 'var(--error)',
            fontFamily: 'var(--font-mono)',
          }}
          role="alert"
          aria-live="polite"
        >
          {submitMessage}
        </div>
      )}
    </form>
  );
}