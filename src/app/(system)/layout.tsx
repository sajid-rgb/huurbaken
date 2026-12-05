import type { ReactNode } from 'react';
import { baseMetadata, baseViewport } from '../styles';

export const metadata = { ...baseMetadata, robots: { index: false, follow: false } };
export const viewport = baseViewport;

/** Root layout for non-localised routes: the "/" language redirect and the English-only admin portal. */
export default function SystemLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
