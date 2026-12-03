import type { Metadata } from 'next';
import { assertStudioGateway } from '@/lib/auth/session';
import './studio.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Workspace',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noarchive: true,
    },
  },
};

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  await assertStudioGateway();

  return <div className="studio-root min-h-screen bg-slate-950 text-slate-100">{children}</div>;
}
