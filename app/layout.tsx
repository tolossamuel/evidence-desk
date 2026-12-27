import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/schibsted-grotesk';
import '@tensorpass/aiconnect-react/styles.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Samuel Tolossa: the evidence',
  description: 'Paste a job post and see which requirements Samuel Tolossa\'s public code backs, with a link for each.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
