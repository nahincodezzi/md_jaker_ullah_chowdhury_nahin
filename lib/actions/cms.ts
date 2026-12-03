'use server';

import { revalidatePath } from 'next/cache';
import { draftMode } from 'next/headers';
import { z } from 'zod';
import { logAdminActivity } from '@/lib/auth/activity';
import { requireVerifiedAdmin } from '@/lib/auth/session';
import {
  captureStatusSnapshot,
  discardAllDrafts,
  findMediaUsage,
  publishAllDrafts,
  restoreSnapshotIntoDraft,
  sanitizeDraftPayload,
} from '@/lib/db/cms-mutations';
import { sanitizeRichText, sanitizeSvg } from '@/lib/sanitize/html';
import { createAdminServiceClient } from '@/lib/supabase/server';
import {
  aboutContentSchema,
  artifactsContentSchema,
  contactContentSchema,
  educationContentSchema,
  footerContentSchema,
  headerContentSchema,
  heroContentSchema,
  siteSettingsContentSchema,
  testRunnerContentSchema,
  toolsBarContentSchema,
  workContentSchema,
} from '@/lib/validation/schemas';

const SECTION_CONTENT_SCHEMAS: Record<string, z.ZodTypeAny> = {
  site_settings: siteSettingsContentSchema,
  header: headerContentSchema,
  hero: heroContentSchema,
  tools_bar: toolsBarContentSchema,
  about: aboutContentSchema,
  work: workContentSchema,
  test_runner: testRunnerContentSchema,
  artifacts: artifactsContentSchema,
  education: educationContentSchema,
  contact: contactContentSchema,
  footer: footerContentSchema,
};

function sanitizeSectionJson(sectionKey: string, contentJson: Record<string, unknown>): Record<string, unknown> {
  const schema = SECTION_CONTENT_SCHEMAS[sectionKey];
  const validated = schema ? (schema.parse(contentJson) as Record<string, unknown>) : contentJson;

  if (sectionKey === 'hero' && typeof validated.subtitle_html === 'string') {
    validated.subtitle_html = sanitizeRichText(validated.subtitle_html);
  }
  if (sectionKey === 'about' && Array.isArray(validated.paragraphs_html)) {
    validated.paragraphs_html = validated.paragraphs_html.map((p) => sanitizeRichText(String(p)));
  }
  if (sectionKey === 'work' && typeof validated.footnote_html === 'string') {
    validated.footnote_html = sanitizeRichText(validated.footnote_html);
  }
  if (sectionKey === 'contact' && typeof validated.lead_html === 'string') {
    validated.lead_html = sanitizeRichText(validated.lead_html);
  }
  return validated;
}

export async function updateSectionDraftAction(input: {
  section_key: string;
  eyebrow: string;
  title_html: string;
  subtitle: string;
  is_visible: boolean;
  content_json: Record<string, unknown>;
}) {
  const admin = await requireVerifiedAdmin();
  const parsed = z
    .object({
      section_key: z.string().min(1),
      eyebrow: z.string(),
      title_html: z.string(),
      subtitle: z.string(),
      is_visible: z.boolean(),
      content_json: z.record(z.string(), z.unknown()),
    })
    .parse(input);

  const cleanJson = sanitizeSectionJson(parsed.section_key, parsed.content_json);
  const cleanTitle = sanitizeHtmlSafeTitle(parsed.title_html);

  const supabase = createAdminServiceClient();
  const { error } = await supabase
    .from('site_sections')
    .update({
      eyebrow: parsed.eyebrow,
      title_html: cleanTitle,
      subtitle: parsed.subtitle,
      is_visible: parsed.is_visible,
      content_json: cleanJson,
    })
    .eq('section_key', parsed.section_key)
    .eq('status', 'draft');

  if (error) throw new Error(error.message);
  await logAdminActivity('draft_edit', admin.email, { section_key: parsed.section_key });
  return { ok: true, savedAt: new Date().toISOString() };
}

function sanitizeHtmlSafeTitle(raw: string): string {
  // Section titles may use <span class="accent-text">...</span> alongside <em>/<strong>
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');
}

export async function reorderSectionsDraftAction(orderedKeys: string[]) {
  const admin = await requireVerifiedAdmin();
  const keys = z.array(z.string().min(1)).min(1).parse(orderedKeys);
  const supabase = createAdminServiceClient();

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]!;
    const { error } = await supabase
      .from('site_sections')
      .update({ section_order: i })
      .eq('section_key', key)
      .eq('status', 'draft');
    if (error) throw new Error(error.message);
  }

  await logAdminActivity('draft_edit', admin.email, { action: 'reorder_sections' });
  return { ok: true };
}

export async function upsertDraftItemAction(table: string, rawItem: Record<string, unknown>) {
  const admin = await requireVerifiedAdmin();
  const clean = sanitizeDraftPayload(table, rawItem);
  const supabase = createAdminServiceClient();

  if (typeof rawItem.id === 'string' && rawItem.id.length > 0) {
    const id = z.uuid().parse(rawItem.id);
    const updatePayload = { ...clean };
    delete updatePayload.id;
    const { data, error } = await supabase
      .from(table)
      .update(updatePayload)
      .eq('id', id)
      .eq('status', 'draft')
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    await logAdminActivity('draft_edit', admin.email, { table, action: 'update', id });
    return { ok: true, item: data };
  }

  const { data, error } = await supabase.from(table).insert(clean).select('*').single();
  if (error) throw new Error(error.message);
  await logAdminActivity('draft_edit', admin.email, { table, action: 'create', id: data?.id });
  return { ok: true, item: data };
}

export async function deleteDraftItemAction(table: string, itemId: string) {
  const admin = await requireVerifiedAdmin();
  const id = z.uuid().parse(itemId);
  const supabase = createAdminServiceClient();

  // Save deleted item for client undo or backup audit
  const { data: prev } = await supabase.from(table).select('*').eq('id', id).eq('status', 'draft').maybeSingle();
  const { error } = await supabase.from(table).delete().eq('id', id).eq('status', 'draft');
  if (error) throw new Error(error.message);

  await logAdminActivity('draft_edit', admin.email, { table, action: 'delete', id });
  return { ok: true, deletedItem: prev };
}

export async function reorderDraftItemsAction(table: string, orderedIds: string[]) {
  const admin = await requireVerifiedAdmin();
  const ids = z.array(z.uuid()).parse(orderedIds);
  const supabase = createAdminServiceClient();

  for (let i = 0; i < ids.length; i++) {
    const { error } = await supabase
      .from(table)
      .update({ position: i })
      .eq('id', ids[i]!)
      .eq('status', 'draft');
    if (error) throw new Error(error.message);
  }

  await logAdminActivity('draft_edit', admin.email, { table, action: 'reorder', count: ids.length });
  return { ok: true };
}

export async function toggleDraftVisibilityAction(table: string, itemId: string, isVisible: boolean) {
  const admin = await requireVerifiedAdmin();
  const id = z.uuid().parse(itemId);
  const vis = z.boolean().parse(isVisible);
  const supabase = createAdminServiceClient();

  const { error } = await supabase
    .from(table)
    .update({ is_visible: vis })
    .eq('id', id)
    .eq('status', 'draft');
  if (error) throw new Error(error.message);

  await logAdminActivity('draft_edit', admin.email, { table, action: 'toggle_visibility', id, isVisible: vis });
  return { ok: true };
}

export async function upsertGalleryItemDraftAction(input: {
  id?: string;
  title_alt: string;
  dark_media_id: string;
  light_media_id?: string | null;
  position: number;
  is_visible: boolean;
}) {
  const admin = await requireVerifiedAdmin();
  const parsed = z
    .object({
      id: z.uuid().optional(),
      title_alt: z.string().trim().min(1),
      dark_media_id: z.uuid(),
      light_media_id: z.uuid().nullable().optional(),
      position: z.number().int().min(0),
      is_visible: z.boolean().default(true),
    })
    .parse(input);

  const supabase = createAdminServiceClient();
  const payload = {
    title_alt: parsed.title_alt,
    dark_media_id: parsed.dark_media_id,
    light_media_id: parsed.light_media_id || null,
    position: parsed.position,
    is_visible: parsed.is_visible,
    status: 'draft' as const,
  };

  if (parsed.id) {
    const { data, error } = await supabase
      .from('gallery_items')
      .update(payload)
      .eq('id', parsed.id)
      .eq('status', 'draft')
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    await logAdminActivity('draft_edit', admin.email, { table: 'gallery_items', action: 'update', id: parsed.id });
    return { ok: true, item: data };
  }

  const { data, error } = await supabase.from('gallery_items').insert(payload).select('*').single();
  if (error) throw new Error(error.message);
  await logAdminActivity('draft_edit', admin.email, { table: 'gallery_items', action: 'create', id: data?.id });
  return { ok: true, item: data };
}

export async function addProjectScreenshotDraftAction(input: {
  project_id: string;
  media_id: string;
  caption: string;
  position: number;
}) {
  const admin = await requireVerifiedAdmin();
  const parsed = z
    .object({
      project_id: z.uuid(),
      media_id: z.uuid(),
      caption: z.string().default(''),
      position: z.number().int().min(0),
    })
    .parse(input);
  const supabase = createAdminServiceClient();
  const { data, error } = await supabase
    .from('project_screenshots')
    .insert({ ...parsed, is_visible: true, status: 'draft' })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  await logAdminActivity('draft_edit', admin.email, { table: 'project_screenshots', action: 'create', id: data?.id });
  return { ok: true, item: data };
}

export async function uploadMediaAction(formData: FormData) {
  const admin = await requireVerifiedAdmin();
  const file = formData.get('file');
  const altText = String(formData.get('alt_text') ?? '').trim();
  const replaceMediaId = String(formData.get('replace_media_id') ?? '').trim();

  if (!(file instanceof File)) {
    throw new Error('Missing file payload.');
  }
  if (!altText) {
    throw new Error('Alt text is required for accessibility.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('File exceeds 10 MB limit.');
  }

  const allowedTypes = new Set(['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml', 'image/x-icon']);
  if (!allowedTypes.has(file.type)) {
    throw new Error(`Unsupported file MIME type: ${file.type}`);
  }

  let buffer: Buffer = Buffer.from(await file.arrayBuffer());
  if (file.type === 'image/svg+xml') {
    const cleaned = sanitizeSvg(buffer.toString('utf8'));
    if (!cleaned.ok) {
      throw new Error(cleaned.error);
    }
    buffer = Buffer.from(cleaned.svg, 'utf8');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `uploads/${Date.now()}_${safeName}`;
  const supabase = createAdminServiceClient();

  const { error: upErr } = await supabase.storage
    .from('media')
    .upload(storagePath, buffer, { contentType: file.type, upsert: true });
  if (upErr) throw new Error(upErr.message);

  const { data: urlData } = supabase.storage.from('media').getPublicUrl(storagePath);

  if (replaceMediaId) {
    const id = z.uuid().parse(replaceMediaId);
    const { data, error } = await supabase
      .from('media')
      .update({
        filename: safeName,
        storage_path: storagePath,
        public_url: urlData.publicUrl,
        mime_type: file.type,
        bytes: buffer.byteLength,
        alt_text: altText,
      })
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    await logAdminActivity('media_upload', admin.email, { action: 'replace', id, filename: safeName });
    return { ok: true, media: data };
  }

  const { data, error } = await supabase
    .from('media')
    .insert({
      filename: safeName,
      storage_path: storagePath,
      public_url: urlData.publicUrl,
      mime_type: file.type,
      bytes: buffer.byteLength,
      alt_text: altText,
      is_public: true,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await logAdminActivity('media_upload', admin.email, { action: 'upload', id: data?.id, filename: safeName });
  return { ok: true, media: data };
}

export async function renameMediaAction(mediaId: string, filename: string, altText: string) {
  const admin = await requireVerifiedAdmin();
  const id = z.uuid().parse(mediaId);
  const cleanName = z.string().trim().min(1).parse(filename);
  const cleanAlt = z.string().trim().min(1).parse(altText);

  const supabase = createAdminServiceClient();
  const { error } = await supabase.from('media').update({ filename: cleanName, alt_text: cleanAlt }).eq('id', id);
  if (error) throw new Error(error.message);
  await logAdminActivity('draft_edit', admin.email, { action: 'media_rename', id });
  return { ok: true };
}

export async function deleteMediaAction(mediaId: string) {
  const admin = await requireVerifiedAdmin();
  const id = z.uuid().parse(mediaId);
  const usages = await findMediaUsage(id);

  if (usages.length > 0) {
    return {
      ok: false as const,
      error: `Cannot delete: file is currently in use (${usages.join(', ')})`,
      usages,
    };
  }

  const supabase = createAdminServiceClient();
  const { data: row } = await supabase.from('media').select('storage_path').eq('id', id).maybeSingle();
  if (row?.storage_path) {
    await supabase.storage.from('media').remove([String(row.storage_path)]);
  }
  const { error } = await supabase.from('media').delete().eq('id', id);
  if (error) throw new Error(error.message);

  await logAdminActivity('media_delete', admin.email, { id });
  return { ok: true as const };
}

export async function uploadCvAction(formData: FormData) {
  const admin = await requireVerifiedAdmin();
  const file = formData.get('file');
  const label = String(formData.get('label') ?? '').trim();
  const downloadFilename = String(formData.get('download_filename') ?? '').trim();
  const setActive = formData.get('is_active') === 'true';

  if (!(file instanceof File)) throw new Error('PDF file is required.');
  if (file.type !== 'application/pdf') throw new Error('Only application/pdf files are allowed.');
  if (!label) throw new Error('CV label is required.');

  const safeDownload = (downloadFilename || file.name).replace(/[^a-zA-Z0-9._-]/g, '_');
  const finalDownload = safeDownload.toLowerCase().endsWith('.pdf') ? safeDownload : `${safeDownload}.pdf`;
  const storagePath = `cv/${Date.now()}_${finalDownload}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = createAdminServiceClient();
  const { error: upErr } = await supabase.storage
    .from('media')
    .upload(storagePath, buffer, { contentType: 'application/pdf', upsert: true });
  if (upErr) throw new Error(upErr.message);

  const { data: urlData } = supabase.storage.from('media').getPublicUrl(storagePath);

  if (setActive) {
    await supabase.from('cv_files').update({ is_active: false }).eq('is_active', true);
  }

  const { data, error } = await supabase
    .from('cv_files')
    .insert({
      label,
      download_filename: finalDownload,
      storage_path: storagePath,
      public_url: urlData.publicUrl,
      bytes: buffer.byteLength,
      is_active: setActive,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);

  if (setActive) {
    revalidatePath('/');
    revalidatePath('/cv');
  }
  await logAdminActivity('cv_upload', admin.email, { id: data?.id, setActive, finalDownload });
  return { ok: true, cv: data };
}

export async function setActiveCvAction(cvId: string) {
  const admin = await requireVerifiedAdmin();
  const id = z.uuid().parse(cvId);
  const supabase = createAdminServiceClient();

  await supabase.from('cv_files').update({ is_active: false }).eq('is_active', true);
  const { error } = await supabase.from('cv_files').update({ is_active: true }).eq('id', id);
  if (error) throw new Error(error.message);

  revalidatePath('/');
  revalidatePath('/cv');
  await logAdminActivity('cv_activate', admin.email, { id });
  return { ok: true };
}

export async function deleteCvAction(cvId: string) {
  const admin = await requireVerifiedAdmin();
  const id = z.uuid().parse(cvId);
  const supabase = createAdminServiceClient();

  const { data: row } = await supabase.from('cv_files').select('*').eq('id', id).maybeSingle();
  if (!row) throw new Error('CV not found.');
  if (row.is_active) {
    return { ok: false as const, error: 'Cannot delete the active CV. Activate another CV first.' };
  }

  if (row.storage_path) {
    await supabase.storage.from('media').remove([String(row.storage_path)]);
  }
  await supabase.from('cv_files').delete().eq('id', id).throwOnError();
  await logAdminActivity('media_delete', admin.email, { cvId: id });
  return { ok: true as const };
}

export async function enablePreviewAction() {
  await requireVerifiedAdmin();
  const draft = await draftMode();
  draft.enable();
  return { ok: true, previewUrl: '/' };
}

export async function publishAction(summary = '') {
  const admin = await requireVerifiedAdmin();
  const { versionNumber } = await publishAllDrafts(admin.email, summary);
  await logAdminActivity('publish', admin.email, { versionNumber, summary });
  return { ok: true, versionNumber, publishedAt: new Date().toISOString() };
}

export async function discardDraftsAction() {
  const admin = await requireVerifiedAdmin();
  await discardAllDrafts();
  await logAdminActivity('draft_discard', admin.email);
  return { ok: true };
}

export async function restoreRevisionAction(revisionId: string) {
  const admin = await requireVerifiedAdmin();
  const id = z.uuid().parse(revisionId);
  const supabase = createAdminServiceClient();

  const { data: rev, error } = await supabase.from('revisions').select('*').eq('id', id).single();
  if (error || !rev) throw new Error('Revision not found.');

  await restoreSnapshotIntoDraft(rev.snapshot_json as Record<string, unknown>);
  await logAdminActivity('revision_restore', admin.email, {
    revisionId: id,
    versionNumber: rev.version_number,
  });
  return { ok: true, restoredVersion: rev.version_number as number };
}

export async function exportBackupAction() {
  await requireVerifiedAdmin();
  const supabase = createAdminServiceClient();
  const [published, draft, mediaRes, cvRes] = await Promise.all([
    captureStatusSnapshot('published'),
    captureStatusSnapshot('draft'),
    supabase.from('media').select('*'),
    supabase.from('cv_files').select('*'),
  ]);

  return {
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    published,
    draft,
    media: mediaRes.data ?? [],
    cv_files: cvRes.data ?? [],
  };
}

export async function importBackupAction(rawJsonText: string, dryRun: boolean) {
  const admin = await requireVerifiedAdmin();
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawJsonText);
  } catch {
    throw new Error('Invalid JSON file format.');
  }

  const envelopeSchema = z.object({
    schemaVersion: z.number().int().min(1),
    published: z.record(z.string(), z.array(z.record(z.string(), z.unknown()))).optional(),
    draft: z.record(z.string(), z.array(z.record(z.string(), z.unknown()))),
  });

  const validated = envelopeSchema.parse(parsedJson);
  const draftData = validated.draft;

  const summary = {
    sectionsCount: draftData.site_sections?.length ?? 0,
    projectsCount: draftData.projects?.length ?? 0,
    experiencesCount: draftData.experiences?.length ?? 0,
    galleryCount: draftData.gallery_items?.length ?? 0,
    scenariosCount: draftData.runner_scenarios?.length ?? 0,
  };

  if (dryRun) {
    return { ok: true, dryRun: true, summary };
  }

  await restoreSnapshotIntoDraft(draftData);
  await logAdminActivity('backup_import', admin.email, summary);
  return { ok: true, dryRun: false, summary };
}
