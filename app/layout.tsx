import type { Metadata, Viewport } from 'next';
import './globals.css';

function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (production) return new URL(`https://${production}`);
  const vercel = process.env.VERCEL_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL('https://astromap.asyntes.com');
}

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
  metadataBase: siteUrl(),
  title: 'astromap by asyntes',
  description,
  applicationName: 'astromap',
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
    title: 'astromap by asyntes',
    description,
    siteName: 'astromap',
    url: '/',
    images: [
      {
        url: '/og.jpg',
        width: 1200,
        height: 630,
        alt: 'astromap: a logarithmic 3D map of photographed deep-sky objects',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'astromap by asyntes',
    description,
    images: ['/og.jpg'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'astromap',
  },
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
