import { Metadata } from 'next';
import { LegalPageView } from '@/components/sections/LegalPageView';
import { generateBaseMetadata } from '@/lib/metadata';

export const metadata: Metadata = generateBaseMetadata({
  title: 'Privacy Policy',
  description: 'Privacy policy and data handling details for Vatsal Chauhan Portfolio.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <LegalPageView
      eyebrow="Legal"
      title="Privacy Policy"
      updated="December 2026"
      sections={[
        {
          title: 'Information Collected',
          body: 'When you reach out via the contact form, only the details you voluntarily enter (name, email address, subject, and message) are transmitted so I can respond to your inquiry.',
        },
        {
          title: 'Use of Information',
          body: 'Contact details are used strictly to communicate regarding internships, collaborations, engineering inquiries, or project discussions. Your information is never sold or shared with third-party marketers.',
        },
        {
          title: 'Preferences & Local Storage',
          body: 'Theme preferences (dark/light mode) and cookie banner choices are stored locally in your browser so the interface remembers your selection between visits.',
        },
      ]}
    />
  );
}
