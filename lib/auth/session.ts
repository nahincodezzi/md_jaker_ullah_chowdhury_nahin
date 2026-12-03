import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { serverEnv } from '@/lib/env';

export const STUDIO_IDLE_COOKIE = 'nahin_studio_last_active';
export const STUDIO_LOGIN_AT_COOKIE = 'nahin_studio_login_at';
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
export const ABSOLUTE_TIMEOUT_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface VerifiedAdmin {
  id: string;
  email: string;
}

/**
 * Verifies that the request came through proxy.ts matching ADMIN_PATH.
 * Direct hits to /_studio without the internal gateway header receive 404.
 */
export async function assertStudioGateway(): Promise<{ studioBase: string }> {
  const h = await headers();
  const gateway = h.get('x-studio-gateway');
  const expected = process.env.ADMIN_PATH?.trim().replace(/^\/+|\/+$/g, '');
  if (!expected || !gateway || gateway !== expected) {
    notFound();
  }
  const studioBase = h.get('x-studio-base') || `/${expected}`;
  return { studioBase };
}

/**
 * Verifies the active Supabase Auth session server-side, checks ADMIN_EMAIL match,
 * and enforces idle & absolute session timeouts.
 */
export async function getVerifiedAdmin(touchIdle = false): Promise<VerifiedAdmin | null> {
  if (!serverEnv.hasSupabasePublicConfig()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) return null;
    if (user.email.toLowerCase() !== serverEnv.adminEmail) return null;

    const cookieStore = await cookies();
    const now = Date.now();
    const lastActiveRaw = cookieStore.get(STUDIO_IDLE_COOKIE)?.value;
    const loginAtRaw = cookieStore.get(STUDIO_LOGIN_AT_COOKIE)?.value;

    if (!lastActiveRaw || !loginAtRaw) {
      return null;
    }

    const lastActive = Number(lastActiveRaw);
    const loginAt = Number(loginAtRaw);
    if (!Number.isFinite(lastActive) || now - lastActive > IDLE_TIMEOUT_MS) {
      return null;
    }
    if (!Number.isFinite(loginAt) || now - loginAt > ABSOLUTE_TIMEOUT_MS) {
      return null;
    }

    if (touchIdle) {
      try {
        cookieStore.set(STUDIO_IDLE_COOKIE, String(now), {
          httpOnly: true,
          sameSite: 'lax',
          secure: serverEnv.useSecureCookies(),
          path: '/',
        });
      } catch {
        // Ignored inside read-only Server Component renders
      }
    }

    return { id: user.id, email: user.email };
  } catch {
    return null;
  }
}

export async function requireVerifiedAdmin(): Promise<VerifiedAdmin> {
  const admin = await getVerifiedAdmin(true);
  if (!admin) {
    throw new Error('Unauthorized: valid admin session required.');
  }
  return admin;
}
