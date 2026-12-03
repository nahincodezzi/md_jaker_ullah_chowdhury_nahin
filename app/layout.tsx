import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Md Jaker Ullah Chowdhury Nahin — SQA & Automation Engineer',
  description:
    'Portfolio of Md Jaker Ullah Chowdhury Nahin, Associate QA Engineer at Codezzi (A SkyTech Venture).',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/images/favicon.svg" type="image/svg+xml" />
      </head>
      <body>{children}</body>
    </html>
  );
}
