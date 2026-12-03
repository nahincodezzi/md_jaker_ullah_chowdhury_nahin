'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { serverEnv } from '@/lib/env';
import { logAdminActivity } from './activity';
import {
  getVerifiedAdmin,
  STUDIO_IDLE_COOKIE,
  STUDIO_LOGIN_AT_COOKIE,
} from './session';

const loginInputSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export interface LoginActionState {
  error: string | null;
}

function getCookieBaseOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: serverEnv.useSecureCookies(),
    path: '/',
  };
}

export async function signInAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const h = await headers();
  const gateway = h.get('x-studio-gateway');
  if (!gateway || gateway !== serverEnv.adminPath) {
    return { error: 'Invalid credentials' };
  }
  const studioBase = h.get('x-studio-base') || `/${serverEnv.adminPath}`;

  const parsed = loginInputSchema.safeParse({
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
  });

  if (!parsed.success) {
    await logAdminActivity('sign_in_failure', null, { reason: 'malformed_input' });
    return { error: 'Invalid credentials' };
  }

  const { email, password } = parsed.data;
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user || !data.user.email) {
    await logAdminActivity('sign_in_failure', email.toLowerCase(), { reason: 'auth_rejected' });
    return { error: 'Invalid credentials' };
  }

  if (data.user.email.toLowerCase() !== serverEnv.adminEmail) {
    await supabase.auth.signOut({ scope: 'local' });
    await logAdminActivity('sign_in_failure', data.user.email.toLowerCase(), { reason: 'non_admin_email' });
    return { error: 'Invalid credentials' };
  }

  const now = String(Date.now());
  const cookieStore = await cookies();
  cookieStore.set(STUDIO_IDLE_COOKIE, now, getCookieBaseOptions());
  cookieStore.set(STUDIO_LOGIN_AT_COOKIE, now, getCookieBaseOptions());

  await logAdminActivity('sign_in_success', data.user.email.toLowerCase());
  redirect(studioBase);
}

export async function signOutAction(allDevices = false): Promise<void> {
  const h = await headers();
  const studioBase = h.get('x-studio-base') || `/${serverEnv.adminPath}`;
  const admin = await getVerifiedAdmin(false);

  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut({ scope: allDevices ? 'global' : 'local' });

  const cookieStore = await cookies();
  cookieStore.delete(STUDIO_IDLE_COOKIE);
  cookieStore.delete(STUDIO_LOGIN_AT_COOKIE);

  if (admin) {
    await logAdminActivity(allDevices ? 'sign_out_all' : 'sign_out', admin.email);
  }

  redirect(studioBase);
}
