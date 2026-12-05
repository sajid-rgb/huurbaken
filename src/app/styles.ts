/**
 * Global styles and self-hosted fonts, shared by both root layouts
 * (`[lang]` for the public site, `(system)` for the redirect and admin portal).
 */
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
import { SITE_URL } from '@/lib/site';

export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png', sizes: '96x96' },
    ],
    shortcut: '/favicon.png',
  },
};

export const baseViewport: Viewport = {
  themeColor: '#17382f',
};
