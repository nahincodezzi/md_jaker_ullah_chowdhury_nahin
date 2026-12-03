import { createServerClient } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { serverEnv } from '@/lib/env';

/**
 * Stateless public read client (uses anon key, NO cookies).
 * Safe for static generation (SSG) and on-demand ISR without forcing dynamic rendering.
 */
export function createPublicReadClient(): SupabaseClient {
  return createClient(serverEnv.supabaseUrl, serverEnv.supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Cookie-aware server client for authenticated Admin Server Components,
 * Route Handlers, and Server Actions.
 */
export async function createServerSupabaseClient(): Promise<SupabaseClient> {
  const cookieStore = await cookies();

  return createServerClient(serverEnv.supabaseUrl, serverEnv.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, {
              ...options,
              httpOnly: true,
              sameSite: 'lax',
              secure: process.env.NODE_ENV === 'production',
            });
          });
        } catch {
          // Called from a read-only Server Component; proxy.ts handles token refresh.
        }
      },
    },
  });
}

/**
 * Privileged server-only client using SUPABASE_SERVICE_ROLE_KEY.
 * Strictly for seed scripts, cron keep-alive, and atomic CMS revision/publish operations
 * AFTER admin identity is already verified.
 */
export function createAdminServiceClient(): SupabaseClient {
  return createClient(serverEnv.supabaseUrl, serverEnv.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
