import type { Metadata, Viewport } from 'next';
import { Header } from '@/src/components/Header';
import { PrivacyNotice } from '@/src/components/PrivacyNotice';

const description =
  'Privacy notice for astromap by Asyntes. Informativa privacy di astromap di Asyntes.';

export const metadata: Metadata = {
  title: 'Privacy | Astromap by Asyntes',
  description,
  alternates: {
    canonical: 'https://astromap.asyntes.com/privacy',
  },
  openGraph: {
    title: 'Privacy | Astromap by Asyntes',
    description,
    url: 'https://astromap.asyntes.com/privacy',
    siteName: 'Astromap by Asyntes',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy | Astromap by Asyntes',
    description,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  userScalable: true,
};

export default function PrivacyPage() {
  return (
    <>
      <Header variant="solid" />
      <PrivacyNotice />
    </>
  );
}
