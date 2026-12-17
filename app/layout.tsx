import type { Metadata, Viewport } from 'next';
import { LocaleSync } from '@/src/lib/i18n';
import { LOCALE_SCRIPT } from '@/src/lib/locale';
import './globals.css';

const siteUrl = new URL('https://astromap.asyntes.com');
const title = 'Astromap by Asyntes';
const previewImage = {
  url: 'https://astromap.asyntes.com/og.png',
  width: 1200,
  height: 548,
  alt: 'Astromap by Asyntes',
};

const description =
  'A 3D map of the deep-sky and solar-system objects Antonio Santese photographed from his backyard in southern Italy with a ZWO Seestar S50 Pro. Distances are on a logarithmic scale.';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#000000',
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title,
  description,
  applicationName: title,
  alternates: {
    canonical: siteUrl.href,
  },
  authors: [{ name: 'Antonio Santese', url: 'https://asyntes.com' }],
  keywords: [
    'astrophotography',
    'Seestar S50 Pro',
    'deep sky',
    'Messier',
    '3D map',
    'asyntes',
    'Oria',
  ],
  openGraph: {
    type: 'website',
    title,
    description,
    siteName: title,
    url: siteUrl.href,
    images: [previewImage],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [previewImage],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title,
  },
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: LOCALE_SCRIPT }} />
        <LocaleSync />
        {children}
      </body>
    </html>
  );
}
