'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { SiteConfig } from '@/lib/schema';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface ResumeViewProps {
  siteConfig: SiteConfig;
}

const EDUCATION = [
  {
    school: 'Shri Shankaracharya Institute of Professional Management and Technology (SSIPMT)',
    degree: 'B.Tech in Computer Science & Engineering (AI)',
    period: '2024 – 2028',
    score: 'CPI: 8.0',
  },
  {
    school: 'Holy Cross Sr. Sec. School',
    degree: 'Higher Secondary (Class XII)',
    period: '2023',
    score: '80%',
  },
];

const SKILL_GROUPS = [
  {
    label: 'Languages',
    items: ['C++', 'Python', 'JavaScript', 'TypeScript', 'HTML', 'CSS'],
  },
  {
    label: 'Frameworks',
    items: ['React.js', 'Next.js', 'Node.js', 'Express.js', 'FastAPI'],
  },
  {
    label: 'AI / ML',
    items: [
      'Machine Learning',
      'Deep Learning',
      'Computer Vision',
      'PyTorch',
      'Scikit-learn',
      'XGBoost',
      'Random Forest',
      'Vision-Language Models',
    ],
  },
  {
    label: 'Databases',
    items: ['PostgreSQL', 'Oracle Database', 'Supabase'],
  },
  {
    label: 'Tools & Ecosystem',
    items: ['Git', 'GCP', 'Socket.IO', 'JWT', 'Tailwind CSS', 'NumPy'],
  },
];

const RESUME_PROJECTS = [
  {
    title: 'SatQuery AI – Multimodal Remote-Sensing AI Assistant',
    period: 'Sep 2026 – Present',
    slug: 'satquery-ai',
    stack: ['PyTorch', 'FastAPI', 'Vision-Language Models', 'Computer Vision', 'GeoTIFF', 'BigEarthNet', 'VRSBench', 'RSVQA', 'CDVQA'],
    bullets: [
      'Developing an agentic AI assistant for natural-language analysis of optical, SAR, and multi-temporal satellite imagery.',
      'Implementing visual question answering, change detection, and optical–SAR fusion.',
      'Fine-tuned Qwen2.5-VL-3B Model.',
    ],
  },
  {
    title: 'Schedulo – AI Timetable Generation System',
    period: 'Sep 2025 – Mar 2026',
    slug: 'schedulo',
    stack: ['React.js', 'Next.js', 'Node.js', 'PostgreSQL', 'Genetic Algorithms', 'Constraint Satisfaction'],
    bullets: [
      'Built a conflict-free timetable generator using Genetic Algorithms and Constraint Satisfaction.',
      'Developed full-stack dashboards with real-time synchronization, role-based access, and faculty management.',
    ],
  },
  {
    title: 'Mental Health Score Prediction',
    period: 'Jul 2026',
    slug: 'mental-health-score',
    stack: ['Python', 'Scikit-learn', 'XGBoost', 'Random Forest', 'FastAPI'],
    bullets: [
      'Developed an ML prediction model using ensemble algorithms and evaluation metrics.',
      'Built FastAPI endpoints for model inference and backend integration.',
    ],
  },
  {
    title: 'Train Ticket Management System',
    period: '2023',
    slug: null,
    stack: ['Python'],
    bullets: ['Built a console-based system for ticket booking, cancellation, and user management.'],
  },
];

const HACKATHONS = [
  { name: 'Smart India Hackathon 2026', detail: 'Developing SatQuery AI for multimodal satellite-image analysis.' },
  { name: 'Smart India Hackathon 2025', detail: 'Developed Schedulo, an AI-based timetable optimization system.' },
  { name: 'HackRx 6.0', detail: 'Participated in solving real-world AI/software problem statements.' },
  { name: 'Google Solution Challenge', detail: 'Built solutions aligned with UN Sustainable Development Goals.' },
];

const CERTIFICATIONS = [
  'AI-First Software Engineering – Infosys Springboard',
  'Vocational Training in Machine Learning',
  'OpenAI GPT Models – Infosys Springboard',
  'GDG Certificate – Solved 500+ CodeChef Problems',
  'GDG Certificate – Frontend Development',
];

const ADDITIONAL_LEARNING = [
  'Data Structures & Algorithms (C++)',
  'Deep Learning',
  'Computer Vision',
  'Machine Learning',
  'Generative AI',
  'Full-Stack Development',
];

export function ResumeView({ siteConfig }: ResumeViewProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [showOriginalPdf, setShowOriginalPdf] = useState(false);

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.resume-reveal',
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, stagger: 0.06, ease: 'expo.out', clearProps: 'transform,opacity' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      ref={rootRef}
      className="resume-page-wrap pt-28 pb-24 lg:pt-36 lg:pb-32 min-h-screen bg-translucent"
    >
      <div className="container-portfolio max-w-4xl">
        {/* Top Action Toolbar */}
        <div className="no-print resume-reveal mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)] block mb-1.5">
              Curriculum Vitae
            </span>
            <h1
              className="text-h2 font-medium leading-[1.0]"
              style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
            >
              Resume
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <a
              href="/Vatsal_Chauhan_Resume.pdf"
              download="Vatsal_Chauhan_Resume.pdf"
              data-cursor="link"
              data-cursor-label="PDF"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider shadow-[0_8px_24px_rgba(255,90,54,0.28)] transition-transform hover:scale-105"
              style={{ backgroundColor: 'var(--accent)', color: '#FFFFFF' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Download PDF</span>
            </a>

            <button
              type="button"
              onClick={() => setShowOriginalPdf((v) => !v)}
              data-cursor="view"
              data-cursor-label={showOriginalPdf ? 'INTERACTIVE' : 'PDF VIEW'}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              style={{ color: 'var(--ink)' }}
            >
              <span>{showOriginalPdf ? 'Interactive View' : 'Preview PDF'}</span>
            </button>

            <a
              href="/Vatsal_Chauhan_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="link"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              style={{ color: 'var(--ink)' }}
            >
              <span>Open PDF ↗</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              data-cursor="link"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              style={{ color: 'var(--ink-2)' }}
            >
              <span>{copied ? 'Email Copied!' : 'Copy Email'}</span>
            </button>
          </div>
        </div>

        {showOriginalPdf ? (
          <div className="resume-reveal rounded-[24px] overflow-hidden surface-tinted border p-2 shadow-2xl" style={{ borderColor: 'var(--line)' }}>
            <iframe
              src="/Vatsal_Chauhan_Resume.pdf#view=FitH"
              title="Vatsal Chauhan Original Resume PDF"
              className="w-full h-[85vh] min-h-[760px] rounded-[18px] bg-white"
            />
          </div>
        ) : (
          <article
            className="resume-sheet resume-reveal rounded-[24px] surface-tinted p-6 sm:p-10 lg:p-12 space-y-8 shadow-2xl"
            aria-label="Vatsal Chauhan Resume"
          >
            {/* Identity Header */}
            <header className="pb-6 border-b flex flex-col sm:flex-row sm:items-end justify-between gap-4" style={{ borderColor: 'var(--line)' }}>
              <div>
                <h2
                  className="text-3xl sm:text-4xl font-bold tracking-tight mb-1"
                  style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
                >
                  {siteConfig.name}
                </h2>
                <p className="resume-accent font-mono text-xs sm:text-sm uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  B.Tech CSE (AI) • Full Stack &amp; AI/ML Developer
                </p>
              </div>

              <div className="flex flex-col sm:items-end gap-1 font-mono text-xs" style={{ color: 'var(--ink-2)' }}>
                <span>Raipur, Chhattisgarh</span>
                <div className="flex flex-wrap sm:justify-end gap-x-3 gap-y-1">
                  <a href={`mailto:${siteConfig.email}`} className="hover:text-[var(--accent)] transition-colors">
                    {siteConfig.email}
                  </a>
                  <span>|</span>
                  <a href="tel:+918349058356" className="hover:text-[var(--accent)] transition-colors">
                    +91 8349058356
                  </a>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  {siteConfig.socials?.linkedin && (
                    <a href={siteConfig.socials.linkedin} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-[var(--accent)]">
                      LinkedIn
                    </a>
                  )}
                  {siteConfig.socials?.github && (
                    <a href={siteConfig.socials.github} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-[var(--accent)]">
                      GitHub
                    </a>
                  )}
                  {siteConfig.socials?.leetcode && (
                    <a href={siteConfig.socials.leetcode} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-[var(--accent)]">
                      LeetCode
                    </a>
                  )}
                </div>
              </div>
            </header>

            {/* Education */}
            <section aria-labelledby="resume-edu">
              <h3 id="resume-edu" className="resume-accent font-mono text-xs uppercase tracking-[0.2em] mb-4" style={{ color: 'var(--accent)' }}>
                Education
              </h3>
              <div className="space-y-4">
                {EDUCATION.map((edu) => (
                  <div key={edu.school} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-3 border-b last:border-b-0 last:pb-0" style={{ borderColor: 'var(--line)' }}>
                    <div>
                      <h4 className="text-base sm:text-lg font-semibold" style={{ color: 'var(--ink)' }}>
                        {edu.school}
                      </h4>
                      <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
                        {edu.degree}
                      </p>
                    </div>
                    <div className="font-mono text-xs sm:text-right shrink-0" style={{ color: 'var(--ink-2)' }}>
                      <div>{edu.period}</div>
                      <div className="resume-accent font-semibold" style={{ color: 'var(--accent)' }}>{edu.score}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Technical Skills */}
            <section aria-labelledby="resume-skills">
              <h3 id="resume-skills" className="resume-accent font-mono text-xs uppercase tracking-[0.2em] mb-4" style={{ color: 'var(--accent)' }}>
                Technical Skills
              </h3>
              <div className="space-y-3">
                {SKILL_GROUPS.map((group) => (
                  <div key={group.label} className="flex flex-col sm:flex-row sm:items-baseline gap-2">
                    <span className="font-mono text-xs uppercase tracking-wider w-36 shrink-0" style={{ color: 'var(--ink)' }}>
                      {group.label}:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((skill) => (
                        <span
                          key={skill}
                          className="resume-chip font-mono text-[11px] px-2.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: 'rgba(255, 90, 54, 0.1)',
                            border: '1px solid rgba(255, 90, 54, 0.25)',
                            color: 'var(--ink)',
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Projects */}
            <section aria-labelledby="resume-projects">
              <h3 id="resume-projects" className="resume-accent font-mono text-xs uppercase tracking-[0.2em] mb-4" style={{ color: 'var(--accent)' }}>
                Projects
              </h3>
              <div className="space-y-4">
                {RESUME_PROJECTS.map((project) => (
                  <div
                    key={project.title}
                    className="p-4 sm:p-5 rounded-[16px] border"
                    style={{ borderColor: 'var(--line)', backgroundColor: 'rgba(255, 90, 54, 0.03)' }}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                      <h4 className="text-base sm:text-lg font-semibold" style={{ color: 'var(--ink)' }}>
                        {project.title}
                      </h4>
                      <div className="flex items-center gap-3 font-mono text-xs">
                        <span style={{ color: 'var(--ink-2)' }}>{project.period}</span>
                        {project.slug && (
                          <Link
                            href={`/work/${project.slug}`}
                            className="no-print resume-accent underline underline-offset-4 hover:opacity-80"
                            style={{ color: 'var(--accent)' }}
                          >
                            Case Study ↗
                          </Link>
                        )}
                      </div>
                    </div>

                    <p className="font-mono text-[11px] italic mb-2.5" style={{ color: 'var(--ink-2)' }}>
                      {project.stack.join(', ')}
                    </p>

                    <ul className="list-disc pl-5 space-y-1 text-sm" style={{ color: 'var(--ink-2)' }}>
                      {project.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Hackathons & Certifications Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t" style={{ borderColor: 'var(--line)' }}>
              <section aria-labelledby="resume-hackathons">
                <h3 id="resume-hackathons" className="resume-accent font-mono text-xs uppercase tracking-[0.2em] mb-3" style={{ color: 'var(--accent)' }}>
                  Hackathons
                </h3>
                <ul className="space-y-2 text-sm" style={{ color: 'var(--ink-2)' }}>
                  {HACKATHONS.map((h) => (
                    <li key={h.name}>
                      <strong style={{ color: 'var(--ink)' }}>{h.name}</strong> — {h.detail}
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="resume-certs">
                <h3 id="resume-certs" className="resume-accent font-mono text-xs uppercase tracking-[0.2em] mb-3" style={{ color: 'var(--accent)' }}>
                  Certifications
                </h3>
                <ul className="list-disc pl-4 space-y-1.5 text-sm" style={{ color: 'var(--ink-2)' }}>
                  {CERTIFICATIONS.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Additional Learning & Languages */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t" style={{ borderColor: 'var(--line)' }}>
              <section aria-labelledby="resume-learning">
                <h3 id="resume-learning" className="resume-accent font-mono text-xs uppercase tracking-[0.2em] mb-2.5" style={{ color: 'var(--accent)' }}>
                  Additional Learning
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  {ADDITIONAL_LEARNING.join(', ')}.
                </p>
              </section>

              <section aria-labelledby="resume-lang">
                <h3 id="resume-lang" className="resume-accent font-mono text-xs uppercase tracking-[0.2em] mb-2.5" style={{ color: 'var(--accent)' }}>
                  Languages &amp; Interests
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  Hindi, Gujarati, English | Online Multiplayer Games, Algorithmic Learning, AI Research
                </p>
              </section>
            </div>
          </article>
        )}

        {/* Bottom Back CTA */}
        <div className="no-print mt-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/work"
            data-cursor="view"
            className="font-mono text-xs uppercase tracking-wider underline underline-offset-4 hover:text-[var(--accent)]"
            style={{ color: 'var(--ink)' }}
          >
            ← Back to Selected Work
          </Link>
          <Link
            href="/contact"
            data-cursor="link"
            className="font-mono text-xs uppercase tracking-wider text-[var(--accent)] underline underline-offset-4 hover:opacity-80"
          >
            Get in Touch ↗
          </Link>
        </div>
      </div>
    </div>
  );
}
