import { headers } from 'next/headers';
import { createAdminServiceClient } from '@/lib/supabase/server';
import { serverEnv } from '@/lib/env';

export type ActivityEventType =
  | 'sign_in_success'
  | 'sign_in_failure'
  | 'sign_out'
  | 'sign_out_all'
  | 'draft_edit'
  | 'draft_discard'
  | 'publish'
  | 'revision_restore'
  | 'backup_import'
  | 'media_upload'
  | 'media_delete'
  | 'cv_upload'
  | 'cv_activate';

export async function getClientIp(): Promise<string> {
  try {
    const h = await headers();
    const fwd = h.get('x-forwarded-for');
    if (fwd) return fwd.split(',')[0]?.trim() || 'unknown';
    return h.get('x-real-ip') || 'unknown';
  } catch {
    return 'unknown';
  }
}

export async function logAdminActivity(
  eventType: ActivityEventType,
  actorEmail: string | null,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  if (!serverEnv.hasSupabasePublicConfig()) return;
  try {
    const ip = await getClientIp();
    const adminClient = createAdminServiceClient();
    await adminClient.from('activity_log').insert({
      event_type: eventType,
      actor_email: actorEmail,
      ip_address: ip,
      metadata_json: metadata,
    });
  } catch (err) {
    console.error('Activity log error:', err);
  }
}
