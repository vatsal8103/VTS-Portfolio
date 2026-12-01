import { Metadata } from 'next';
import { LegalPageView } from '@/components/sections/LegalPageView';
import { generateBaseMetadata } from '@/lib/metadata';

export const metadata: Metadata = generateBaseMetadata({
  title: 'Terms of Service',
  description: 'Terms of use for Vatsal Chauhan Portfolio.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <LegalPageView
      eyebrow="Legal"
      title="Terms of Service"
      updated="December 2026"
      sections={[
        {
          title: 'Portfolio Showcase',
          body: 'All project descriptions, visual layouts, code samples, and articles presented on this website are provided for informational and portfolio showcase purposes.',
        },
        {
          title: 'Open Source & External Links',
          body: 'Links to external repositories (such as GitHub) and platforms are governed by their respective licenses and terms of service.',
        },
        {
          title: 'Contact & Inquiries',
          body: 'For inquiries regarding project collaborations, licensing, or software engineering opportunities, please use the Contact page.',
        },
      ]}
    />
  );
}
