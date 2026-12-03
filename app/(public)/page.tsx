import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import { PortfolioPageView } from '@/components/public/PortfolioPageView';
import { getVerifiedAdmin } from '@/lib/auth/session';
import { loadPortfolioSnapshot } from '@/lib/db/portfolio';
import { serverEnv } from '@/lib/env';

export const revalidate = false;

export async function generateMetadata(): Promise<Metadata> {
  const snapshot = await loadPortfolioSnapshot('published');
  if (!snapshot) {
    return {
      title: 'Md Jaker Ullah Chowdhury Nahin — SQA & Automation Engineer',
    };
  }
  const s = snapshot.siteSettings;
  const ogImage = s.og_image_url || snapshot.hero.profile_image_url;
  return {
    metadataBase: new URL(serverEnv.siteUrl),
    title: s.page_title,
    description: s.meta_description,
    openGraph: {
      title: s.og_title,
      description: s.og_description,
      url: serverEnv.siteUrl,
      type: 'website',
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    icons: {
      icon: '/images/favicon.svg',
      apple: '/images/apple-touch-icon.png',
    },
    manifest: '/images/site.webmanifest',
  };
}

export default async function PublicPortfolioPage() {
  const draft = await draftMode();
  let useDraft = false;
  if (draft.isEnabled) {
    const admin = await getVerifiedAdmin();
    useDraft = Boolean(admin);
  }

  const snapshot = await loadPortfolioSnapshot(useDraft ? 'draft' : 'published');
  if (!snapshot) {
    return (
      <main className="container" style={{ paddingBlock: '80px' }}>
        <h1>Portfolio content not seeded yet</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>
          Configure Supabase environment variables and run <code>npm run db:seed</code>.
        </p>
      </main>
    );
  }

  return <PortfolioPageView snapshot={snapshot} isPreview={useDraft} />;
}
