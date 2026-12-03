import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Md Jaker Ullah Chowdhury Nahin — SQA & Automation Engineer',
  description:
    'Portfolio of Md Jaker Ullah Chowdhury Nahin, Associate QA Engineer at Codezzi (A SkyTech Venture).',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      style={
        {
          '--font-body': `${inter.style.fontFamily}, system-ui, -apple-system, sans-serif`,
          '--font-display': `${plusJakarta.style.fontFamily}, system-ui, -apple-system, sans-serif`,
          '--font-mono': `${jetbrainsMono.style.fontFamily}, ui-monospace, monospace`,
        } as React.CSSProperties
      }
    >
      <head>
        <link rel="icon" href="/images/favicon.svg" type="image/svg+xml" />
      </head>
      <body>{children}</body>
    </html>
  );
}
