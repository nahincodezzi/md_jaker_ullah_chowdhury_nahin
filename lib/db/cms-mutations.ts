import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createAdminServiceClient } from '@/lib/supabase/server';
import { sanitizeRichText } from '@/lib/sanitize/html';
import {
  aboutCardSchema,
  aboutFactSchema,
  certificationSchema,
  contactCardSchema,
  educationSchema,
  experienceSchema,
  footerLinkSchema,
  heroStatSchema,
  languageSchema,
  navItemSchema,
  projectCategorySchema,
  projectSchema,
  runnerLogLineSchema,
  runnerScenarioSchema,
  skillGroupSchema,
  skillItemSchema,
  stlcStepSchema,
  toolsBarItemSchema,
} from '@/lib/validation/schemas';

const FLAT_CONTENT_TABLES = [
  'site_sections',
  'nav_items',
  'hero_stats',
  'tools_bar_items',
  'about_facts',
  'about_cards',
  'stlc_steps',
  'experiences',
  'project_categories',
  'gallery_items',
  'education',
  'certifications',
  'languages',
  'contact_cards',
  'footer_links',
] as const;

export const ALL_ENTITY_TABLES = [
  ...FLAT_CONTENT_TABLES,
  'skill_groups',
  'skills',
  'projects',
  'project_screenshots',
  'runner_scenarios',
  'runner_log_lines',
] as const;

export type CmsEntityTable = (typeof ALL_ENTITY_TABLES)[number];

function stripSystemCols(row: Record<string, unknown>): Record<string, unknown> {
  const copy = { ...row };
  delete copy.id;
  delete copy.created_at;
  delete copy.updated_at;
  return copy;
}

/**
 * Captures a complete JSON snapshot of all CMS content for revision history or backup export.
 */
export async function captureStatusSnapshot(targetStatus: 'draft' | 'published'): Promise<Record<string, unknown[]>> {
  const supabase = createAdminServiceClient();
  const snapshot: Record<string, unknown[]> = {};

  for (const table of ALL_ENTITY_TABLES) {
    const orderCol = table === 'site_sections' ? 'section_order' : 'position';
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq('status', targetStatus)
      .order(orderCol, { ascending: true });
    if (error) throw new Error(`Snapshot read failed on ${table}: ${error.message}`);
    snapshot[table] = data ?? [];
  }

  return snapshot;
}

/**
 * Copies all content from sourceStatus -> destStatus while preserving parent-child FK mappings.
 */
async function syncSnapshotBetweenStatuses(
  sourceStatus: 'draft' | 'published',
  destStatus: 'draft' | 'published'
): Promise<void> {
  const supabase = createAdminServiceClient();
  const src = await captureStatusSnapshot(sourceStatus);

  // Delete destination rows in dependency-safe order (children first)
  const deleteOrder: CmsEntityTable[] = [
    'runner_log_lines',
    'runner_scenarios',
    'project_screenshots',
    'projects',
    'skills',
    'skill_groups',
    ...FLAT_CONTENT_TABLES,
  ];

  for (const tbl of deleteOrder) {
    const { error } = await supabase.from(tbl).delete().eq('status', destStatus);
    if (error) throw new Error(`Failed clearing ${destStatus} in ${tbl}: ${error.message}`);
  }

  // Copy flat tables cleanly
  for (const tbl of FLAT_CONTENT_TABLES) {
    const rows = (src[tbl] as Record<string, unknown>[]).map((r) => ({
      ...stripSystemCols(r),
      status: destStatus,
    }));
    if (rows.length > 0) {
      const { error } = await supabase.from(tbl).insert(rows);
      if (error) throw new Error(`Failed inserting ${destStatus} into ${tbl}: ${error.message}`);
    }
  }

  // Copy skill_groups -> skills with remapped group_id
  const skillGroupMap = new Map<string, string>();
  for (const grp of src.skill_groups as Array<Record<string, unknown>>) {
    const oldId = String(grp.id);
    const { data: inserted, error } = await supabase
      .from('skill_groups')
      .insert({ ...stripSystemCols(grp), status: destStatus })
      .select('id')
      .single();
    if (error || !inserted) throw new Error(`Failed copying skill_group: ${error?.message}`);
    skillGroupMap.set(oldId, String(inserted.id));
  }

  const remappedSkills = (src.skills as Array<Record<string, unknown>>)
    .map((sk) => {
      const newGrp = skillGroupMap.get(String(sk.group_id));
      if (!newGrp) return null;
      return { ...stripSystemCols(sk), group_id: newGrp, status: destStatus };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  if (remappedSkills.length > 0) {
    const { error } = await supabase.from('skills').insert(remappedSkills);
    if (error) throw new Error(`Failed copying skills: ${error.message}`);
  }

  // Copy projects -> project_screenshots with remapped project_id
  const projectMap = new Map<string, string>();
  for (const proj of src.projects as Array<Record<string, unknown>>) {
    const oldId = String(proj.id);
    const { data: inserted, error } = await supabase
      .from('projects')
      .insert({ ...stripSystemCols(proj), status: destStatus })
      .select('id')
      .single();
    if (error || !inserted) throw new Error(`Failed copying project: ${error?.message}`);
    projectMap.set(oldId, String(inserted.id));
  }

  const remappedScreens = (src.project_screenshots as Array<Record<string, unknown>>)
    .map((sc) => {
      const newProj = projectMap.get(String(sc.project_id));
      if (!newProj) return null;
      return { ...stripSystemCols(sc), project_id: newProj, status: destStatus };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  if (remappedScreens.length > 0) {
    const { error } = await supabase.from('project_screenshots').insert(remappedScreens);
    if (error) throw new Error(`Failed copying project_screenshots: ${error.message}`);
  }

  // Copy runner_scenarios -> runner_log_lines with remapped scenario_id
  const scenarioMap = new Map<string, string>();
  for (const sc of src.runner_scenarios as Array<Record<string, unknown>>) {
    const oldId = String(sc.id);
    const { data: inserted, error } = await supabase
      .from('runner_scenarios')
      .insert({ ...stripSystemCols(sc), status: destStatus })
      .select('id')
      .single();
    if (error || !inserted) throw new Error(`Failed copying runner_scenario: ${error?.message}`);
    scenarioMap.set(oldId, String(inserted.id));
  }

  const remappedLines = (src.runner_log_lines as Array<Record<string, unknown>>)
    .map((line) => {
      const newSc = scenarioMap.get(String(line.scenario_id));
      if (!newSc) return null;
      return { ...stripSystemCols(line), scenario_id: newSc, status: destStatus };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  if (remappedLines.length > 0) {
    const { error } = await supabase.from('runner_log_lines').insert(remappedLines);
    if (error) throw new Error(`Failed copying runner_log_lines: ${error.message}`);
  }
}

export async function publishAllDrafts(actorEmail: string, summary: string): Promise<{ versionNumber: number }> {
  await syncSnapshotBetweenStatuses('draft', 'published');

  const supabase = createAdminServiceClient();
  const publishedSnapshot = await captureStatusSnapshot('published');

  const { data: latestRev } = await supabase
    .from('revisions')
    .select('version_number')
    .order('version_number', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextVer = ((latestRev?.version_number as number | undefined) ?? 0) + 1;

  const { error: revErr } = await supabase.from('revisions').insert({
    version_number: nextVer,
    summary: summary.trim() || `Published v${nextVer}`,
    snapshot_json: publishedSnapshot,
    published_by: actorEmail,
  });
  if (revErr) throw new Error(`Revision snapshot save failed: ${revErr.message}`);

  revalidatePath('/');
  revalidatePath('/cv');
  revalidatePath('/sitemap.xml');

  return { versionNumber: nextVer };
}

export async function discardAllDrafts(): Promise<void> {
  await syncSnapshotBetweenStatuses('published', 'draft');
}

export async function restoreSnapshotIntoDraft(rawSnapshot: Record<string, unknown>): Promise<void> {
  const supabase = createAdminServiceClient();

  // Validate core structure before touching DB
  const backupEnvelopeSchema = z.object({
    site_sections: z.array(z.record(z.string(), z.unknown())).min(1),
    projects: z.array(z.record(z.string(), z.unknown())).default([]),
  });
  backupEnvelopeSchema.parse(rawSnapshot);

  const deleteOrder: CmsEntityTable[] = [
    'runner_log_lines',
    'runner_scenarios',
    'project_screenshots',
    'projects',
    'skills',
    'skill_groups',
    ...FLAT_CONTENT_TABLES,
  ];
  for (const tbl of deleteOrder) {
    const { error } = await supabase.from(tbl).delete().eq('status', 'draft');
    if (error) throw new Error(`Failed clearing draft ${tbl}: ${error.message}`);
  }

  for (const tbl of FLAT_CONTENT_TABLES) {
    const rows = ((rawSnapshot[tbl] as Record<string, unknown>[] | undefined) ?? []).map((r) => ({
      ...stripSystemCols(r),
      status: 'draft',
    }));
    if (rows.length > 0) {
      const { error } = await supabase.from(tbl).insert(rows);
      if (error) throw new Error(`Failed restoring ${tbl}: ${error.message}`);
    }
  }

  const skillGroupMap = new Map<string, string>();
  for (const grp of ((rawSnapshot.skill_groups as Record<string, unknown>[] | undefined) ?? [])) {
    const oldId = String(grp.id ?? '');
    const { data: inserted, error } = await supabase
      .from('skill_groups')
      .insert({ ...stripSystemCols(grp), status: 'draft' })
      .select('id')
      .single();
    if (error || !inserted) throw new Error(`Restore skill_group failed: ${error?.message}`);
    if (oldId) skillGroupMap.set(oldId, String(inserted.id));
  }
  const skills = ((rawSnapshot.skills as Record<string, unknown>[] | undefined) ?? [])
    .map((sk) => {
      const gid = skillGroupMap.get(String(sk.group_id ?? ''));
      return gid ? { ...stripSystemCols(sk), group_id: gid, status: 'draft' } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  if (skills.length > 0) {
    await supabase.from('skills').insert(skills).throwOnError();
  }

  const projectMap = new Map<string, string>();
  for (const proj of ((rawSnapshot.projects as Record<string, unknown>[] | undefined) ?? [])) {
    const oldId = String(proj.id ?? '');
    const { data: inserted, error } = await supabase
      .from('projects')
      .insert({ ...stripSystemCols(proj), status: 'draft' })
      .select('id')
      .single();
    if (error || !inserted) throw new Error(`Restore project failed: ${error?.message}`);
    if (oldId) projectMap.set(oldId, String(inserted.id));
  }
  const screens = ((rawSnapshot.project_screenshots as Record<string, unknown>[] | undefined) ?? [])
    .map((sc) => {
      const pid = projectMap.get(String(sc.project_id ?? ''));
      return pid ? { ...stripSystemCols(sc), project_id: pid, status: 'draft' } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  if (screens.length > 0) {
    await supabase.from('project_screenshots').insert(screens).throwOnError();
  }

  const scenarioMap = new Map<string, string>();
  for (const sc of ((rawSnapshot.runner_scenarios as Record<string, unknown>[] | undefined) ?? [])) {
    const oldId = String(sc.id ?? '');
    const { data: inserted, error } = await supabase
      .from('runner_scenarios')
      .insert({ ...stripSystemCols(sc), status: 'draft' })
      .select('id')
      .single();
    if (error || !inserted) throw new Error(`Restore runner_scenario failed: ${error?.message}`);
    if (oldId) scenarioMap.set(oldId, String(inserted.id));
  }
  const lines = ((rawSnapshot.runner_log_lines as Record<string, unknown>[] | undefined) ?? [])
    .map((line) => {
      const sid = scenarioMap.get(String(line.scenario_id ?? ''));
      return sid ? { ...stripSystemCols(line), scenario_id: sid, status: 'draft' } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  if (lines.length > 0) {
    await supabase.from('runner_log_lines').insert(lines).throwOnError();
  }
}

export async function findMediaUsage(mediaId: string): Promise<string[]> {
  const supabase = createAdminServiceClient();
  const usages: string[] = [];

  const [galleryRes, screenRes, sectionsRes] = await Promise.all([
    supabase
      .from('gallery_items')
      .select('title_alt, status')
      .or(`dark_media_id.eq.${mediaId},light_media_id.eq.${mediaId}`),
    supabase.from('project_screenshots').select('caption, status').eq('media_id', mediaId),
    supabase.from('site_sections').select('section_key, status, content_json'),
  ]);

  const { data: mediaRow } = await supabase.from('media').select('public_url').eq('id', mediaId).maybeSingle();
  const targetUrl = mediaRow?.public_url as string | undefined;

  for (const g of (galleryRes.data ?? []) as Array<{ title_alt: string; status: string }>) {
    usages.push(`Gallery: ${g.title_alt} (${g.status})`);
  }
  for (const s of (screenRes.data ?? []) as Array<{ caption: string; status: string }>) {
    usages.push(`Project Screenshot: ${s.caption || 'Untitled'} (${s.status})`);
  }
  if (targetUrl) {
    for (const sec of (sectionsRes.data ?? []) as Array<{
      section_key: string;
      status: string;
      content_json: Record<string, unknown>;
    }>) {
      if (JSON.stringify(sec.content_json).includes(targetUrl)) {
        usages.push(`Section: ${sec.section_key} (${sec.status})`);
      }
    }
  }

  return usages;
}

export function sanitizeDraftPayload(table: string, raw: Record<string, unknown>): Record<string, unknown> {
  const sanitizeStringsInArray = (val: unknown) =>
    Array.isArray(val) ? val.map((x) => sanitizeRichText(String(x))) : [];

  switch (table) {
    case 'nav_items':
      return { ...navItemSchema.parse(raw), status: 'draft' };
    case 'hero_stats':
      return { ...heroStatSchema.parse(raw), status: 'draft' };
    case 'tools_bar_items':
      return { ...toolsBarItemSchema.parse(raw), status: 'draft' };
    case 'about_facts':
      return { ...aboutFactSchema.parse(raw), status: 'draft' };
    case 'about_cards':
      return { ...aboutCardSchema.parse(raw), status: 'draft' };
    case 'stlc_steps':
      return { ...stlcStepSchema.parse(raw), status: 'draft' };
    case 'skill_groups':
      return { ...skillGroupSchema.parse(raw), status: 'draft' };
    case 'skills':
      return { ...skillItemSchema.parse(raw), status: 'draft' };
    case 'experiences': {
      const parsed = experienceSchema.parse(raw);
      return { ...parsed, bullets_json: sanitizeStringsInArray(parsed.bullets_json), status: 'draft' };
    }
    case 'project_categories':
      return { ...projectCategorySchema.parse(raw), status: 'draft' };
    case 'projects': {
      const parsed = projectSchema.parse(raw);
      return {
        ...parsed,
        bullets_json: sanitizeStringsInArray(parsed.bullets_json),
        status: 'draft',
      };
    }
    case 'runner_scenarios':
      return { ...runnerScenarioSchema.parse(raw), status: 'draft' };
    case 'runner_log_lines':
      return { ...runnerLogLineSchema.parse(raw), status: 'draft' };
    case 'education':
      return { ...educationSchema.parse(raw), status: 'draft' };
    case 'certifications':
      return { ...certificationSchema.parse(raw), status: 'draft' };
    case 'languages':
      return { ...languageSchema.parse(raw), status: 'draft' };
    case 'contact_cards':
      return { ...contactCardSchema.parse(raw), status: 'draft' };
    case 'footer_links':
      return { ...footerLinkSchema.parse(raw), status: 'draft' };
    default:
      throw new Error(`Unsupported table: ${table}`);
  }
}

function buildNaturalParentLookup(snap: Record<string, unknown[]>): {
  groupById: Map<string, string>;
  projectById: Map<string, string>;
  scenarioById: Map<string, string>;
} {
  const toMap = (rows: unknown[], keyField: string) =>
    new Map(
      (rows as Array<Record<string, unknown>>).map((r) => [String(r.id), String(r[keyField] ?? '')])
    );

  return {
    groupById: toMap(snap.skill_groups ?? [], 'slug'),
    projectById: toMap(snap.projects ?? [], 'slug'),
    scenarioById: toMap(snap.runner_scenarios ?? [], 'suite_key'),
  };
}

function normalizeRowsForDiff(
  table: CmsEntityTable,
  rows: Array<Record<string, unknown>>,
  lookup: ReturnType<typeof buildNaturalParentLookup>
): Array<Record<string, unknown>> {
  return rows.map((row) => {
    const clean: Record<string, unknown> = { ...stripSystemCols(row), status: '' };
    if (table === 'skills') {
      clean.group_id = lookup.groupById.get(String(row.group_id)) ?? '';
    } else if (table === 'project_screenshots') {
      clean.project_id = lookup.projectById.get(String(row.project_id)) ?? '';
    } else if (table === 'runner_log_lines') {
      clean.scenario_id = lookup.scenarioById.get(String(row.scenario_id)) ?? '';
    }
    return clean;
  });
}

export async function countPendingDraftChanges(): Promise<number> {
  const [draft, pub] = await Promise.all([captureStatusSnapshot('draft'), captureStatusSnapshot('published')]);
  const dLookup = buildNaturalParentLookup(draft);
  const pLookup = buildNaturalParentLookup(pub);
  let diffs = 0;
  for (const tbl of ALL_ENTITY_TABLES) {
    const dNorm = normalizeRowsForDiff(tbl, draft[tbl] as Array<Record<string, unknown>>, dLookup);
    const pNorm = normalizeRowsForDiff(tbl, pub[tbl] as Array<Record<string, unknown>>, pLookup);
    if (JSON.stringify(dNorm) !== JSON.stringify(pNorm)) {
      diffs += 1;
    }
  }
  return diffs;
}
