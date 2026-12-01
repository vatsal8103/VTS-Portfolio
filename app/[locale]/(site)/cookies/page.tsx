import { Metadata } from 'next';
import { LegalPageView } from '@/components/sections/LegalPageView';
import { generateBaseMetadata } from '@/lib/metadata';

export const metadata: Metadata = generateBaseMetadata({
  title: 'Cookie Policy',
  description: 'Cookie preferences and storage usage on Vatsal Chauhan Portfolio.',
  path: '/cookies',
});

export default function CookiesPage() {
  return (
    <LegalPageView
      eyebrow="Legal"
      title="Cookie Policy"
      updated="December 2026"
      sections={[
        {
          title: 'Essential Storage',
          body: 'Essential cookies and localStorage entries preserve basic interface functionality such as your chosen language (English/Hindi), theme mode, and session preloader state.',
        },
        {
          title: 'Analytics & Optional Cookies',
          body: 'Optional analytics or marketing preferences remain disabled unless you explicitly opt in through the Cookie Settings modal in the footer.',
        },
        {
          title: 'Managing Preferences',
          body: 'You can update or revoke cookie consent at any time using the Cookie Settings button located in the site footer.',
        },
      ]}
    />
  );
}
