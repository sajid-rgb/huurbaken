import type { Metadata, Viewport } from 'next';
import '@fontsource/newsreader/400.css';
import '@fontsource/newsreader/400-italic.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://huurbaken.example'),
  title: 'Huurbaken — Uw appartement of pand verkopen, met of zonder huurders',
  description:
    'Huurbaken GmbH koopt appartementen, woningen en woongebouwen rechtstreeks van eigenaren — verhuurd én leegstaand.',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png', sizes: '96x96' },
    ],
    shortcut: '/favicon.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'Huurbaken',
  },
};

export const viewport: Viewport = {
  themeColor: '#17382f',
};

const JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  name: 'Huurbaken GmbH',
  url: 'https://huurbaken.example',
  telephone: '+31302074190',
  email: 'contact@huurbaken.example',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Königsallee 61',
    postalCode: '40212',
    addressLocality: 'Düsseldorf',
    addressCountry: 'DE',
  },
  areaServed: ['DE', 'NL'],
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
      </body>
    </html>
  );
}
