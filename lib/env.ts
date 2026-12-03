// Server-only environment configuration helpers.
// Never import this module from client components ('use client').

function readRequired(name: string): string {
  const val = process.env[name];
  if (!val || !val.trim()) {
    throw new Error(`Missing required server environment variable: ${name}`);
  }
  return val.trim();
}

export const serverEnv = {
  get siteUrl(): string {
    return (process.env.NEXT_PUBLIC_SITE_URL || 'https://mdjakerullahchowdhurynahin.vercel.app').replace(/\/+$/, '');
  },
  get supabaseUrl(): string {
    return readRequired('SUPABASE_URL');
  },
  get supabaseAnonKey(): string {
    return readRequired('SUPABASE_ANON_KEY');
  },
  get supabaseServiceRoleKey(): string {
    return readRequired('SUPABASE_SERVICE_ROLE_KEY');
  },
  get adminPath(): string {
    return readRequired('ADMIN_PATH').replace(/^\/+|\/+$/g, '');
  },
  get adminEmail(): string {
    return readRequired('ADMIN_EMAIL').toLowerCase();
  },
  get revalidateSecret(): string {
    return readRequired('REVALIDATE_SECRET');
  },
  get cronSecret(): string {
    return readRequired('CRON_SECRET');
  },
  hasSupabasePublicConfig(): boolean {
    return Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_ANON_KEY?.trim());
  },
  useSecureCookies(): boolean {
    if (process.env.NODE_ENV !== 'production') return false;
    const url = process.env.NEXT_PUBLIC_SITE_URL || '';
    return !url.startsWith('http://127.0.0.1') && !url.startsWith('http://localhost');
  },
};
