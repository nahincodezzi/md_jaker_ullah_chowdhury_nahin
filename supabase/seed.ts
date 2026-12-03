import fs from 'node:fs/promises';
import path from 'node:path';
import { loadEnvConfig } from '@next/env';
import { createClient } from '@supabase/supabase-js';
import { sanitizeSvg } from '../lib/sanitize/html';
import {
  SEED_ABOUT_CARDS,
  SEED_ABOUT_FACTS,
  SEED_CERTIFICATIONS,
  SEED_CONTACT_CARDS,
  SEED_EDUCATION,
  SEED_EXPERIENCES,
  SEED_FOOTER_LINKS,
  SEED_GALLERY_ITEMS,
  SEED_HERO_STATS,
  SEED_LANGUAGES,
  SEED_NAV_ITEMS,
  SEED_PROJECTS,
  SEED_PROJECT_CATEGORIES,
  SEED_RUNNER_SCENARIOS,
  SEED_SECTIONS,
  SEED_SKILL_GROUPS,
  SEED_STLC_STEPS,
  SEED_TOOLS_BAR_ITEMS,
} from './seed-data';

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}. Populate .env.local first.`);
  }
  return value;
}

async function main() {
  loadEnvConfig(process.cwd());
  const supabaseUrl = requireEnv('SUPABASE_URL');
  const serviceKey = requireEnv('SUPABASE_SERVICE_ROLE_KEY');
  const adminEmail = requireEnv('ADMIN_EMAIL').toLowerCase();

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log('1. Seeding admin_allowlist for single-admin RLS enforcement...');
  const { error: allowErr } = await supabase
    .from('admin_allowlist')
    .upsert({ email: adminEmail }, { onConflict: 'email' });
  if (allowErr) throw allowErr;

  // Helper to upload file from local assets/ into Supabase Storage bucket 'media'
  async function uploadAsset(
    relPath: string,
    storagePath: string,
    mimeType: string,
    altText: string
  ): Promise<{ id: string; publicUrl: string }> {
    const absPath = path.resolve(process.cwd(), relPath);
    let buffer: Buffer = await fs.readFile(absPath);

    if (mimeType === 'image/svg+xml') {
      const cleaned = sanitizeSvg(buffer.toString('utf8'));
      if (!cleaned.ok) {
        throw new Error(`SVG sanitization failed for ${relPath}: ${cleaned.error}`);
      }
      buffer = Buffer.from(cleaned.svg, 'utf8');
    }

    const { error: upErr } = await supabase.storage
      .from('media')
      .upload(storagePath, buffer, { contentType: mimeType, upsert: true });
    if (upErr) throw upErr;

    const { data: urlData } = supabase.storage.from('media').getPublicUrl(storagePath);
    const publicUrl = urlData.publicUrl;

    const { data: mediaRow, error: medErr } = await supabase
      .from('media')
      .upsert(
        {
          filename: path.basename(storagePath),
          storage_path: storagePath,
          public_url: publicUrl,
          mime_type: mimeType,
          bytes: buffer.byteLength,
          alt_text: altText,
          is_public: true,
        },
        { onConflict: 'storage_path' }
      )
      .select('id, public_url')
      .single();

    if (medErr || !mediaRow) throw medErr ?? new Error('Media upsert returned empty');
    return { id: mediaRow.id as string, publicUrl: mediaRow.public_url as string };
  }

  console.log('2. Uploading profile photo, gallery SVGs, and active CV PDF to Supabase Storage...');
  const profileMedia = await uploadAsset(
    'assets/images/profile.jpg',
    'images/profile.jpg',
    'image/jpeg',
    'Md Jaker Ullah Chowdhury Nahin - SQA Engineer'
  );

  const cvAbsPath = path.resolve(process.cwd(), 'assets/cv/SQA_Engineer_Md_Jaker_Ullah_Chowdhury_Nahin.pdf');
  const cvBuf = await fs.readFile(cvAbsPath);
  const cvStoragePath = 'cv/SQA_Engineer_Md_Jaker_Ullah_Chowdhury_Nahin.pdf';
  const { error: cvUpErr } = await supabase.storage
    .from('media')
    .upload(cvStoragePath, cvBuf, { contentType: 'application/pdf', upsert: true });
  if (cvUpErr) throw cvUpErr;
  const { data: cvUrlData } = supabase.storage.from('media').getPublicUrl(cvStoragePath);

  await supabase.from('cv_files').update({ is_active: false }).neq('storage_path', cvStoragePath);
  const { error: cvRowErr } = await supabase.from('cv_files').upsert(
    {
      label: 'SQA Engineer CV (2 Pages — Dec 2026)',
      download_filename: 'SQA_Engineer_Md_Jaker_Ullah_Chowdhury_Nahin.pdf',
      storage_path: cvStoragePath,
      public_url: cvUrlData.publicUrl,
      bytes: cvBuf.byteLength,
      is_active: true,
    },
    { onConflict: 'storage_path' }
  );
  if (cvRowErr) throw cvRowErr;

  const galleryMediaIds: Array<{ darkId: string; lightId: string; title_alt: string; position: number }> = [];
  for (const item of SEED_GALLERY_ITEMS) {
    const dark = await uploadAsset(
      item.dark_file,
      `gallery/${path.basename(item.dark_file)}`,
      'image/svg+xml',
      `${item.title_alt} (Dark)`
    );
    const light = await uploadAsset(
      item.light_file,
      `gallery/${path.basename(item.light_file)}`,
      'image/svg+xml',
      `${item.title_alt} (Light)`
    );
    galleryMediaIds.push({
      darkId: dark.id,
      lightId: light.id,
      title_alt: item.title_alt,
      position: item.position,
    });
  }

  console.log('3. Populating both published and draft content tables cleanly...');
  const tableDeletes = [
    'runner_log_lines',
    'runner_scenarios',
    'project_screenshots',
    'projects',
    'project_categories',
    'skills',
    'skill_groups',
    'gallery_items',
    'site_sections',
    'nav_items',
    'hero_stats',
    'tools_bar_items',
    'about_facts',
    'about_cards',
    'stlc_steps',
    'experiences',
    'education',
    'certifications',
    'languages',
    'contact_cards',
    'footer_links',
  ];
  for (const tbl of tableDeletes) {
    const { error } = await supabase.from(tbl).delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (error) throw error;
  }

  for (const status of ['published', 'draft'] as const) {
    // Sections (update hero profile_image_url & site_settings og_image_url to uploaded Supabase URL)
    const sectionRows = SEED_SECTIONS.map((s) => {
      if (s.section_key === 'hero') {
        return {
          ...s,
          status,
          content_json: { ...s.content_json, profile_image_url: profileMedia.publicUrl },
        };
      }
      if (s.section_key === 'site_settings') {
        return {
          ...s,
          status,
          content_json: { ...s.content_json, og_image_url: profileMedia.publicUrl },
        };
      }
      return { ...s, status };
    });

    await supabase.from('site_sections').insert(sectionRows).throwOnError();
    await supabase.from('nav_items').insert(SEED_NAV_ITEMS.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('hero_stats').insert(SEED_HERO_STATS.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('tools_bar_items').insert(SEED_TOOLS_BAR_ITEMS.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('about_facts').insert(SEED_ABOUT_FACTS.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('about_cards').insert(SEED_ABOUT_CARDS.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('stlc_steps').insert(SEED_STLC_STEPS.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('experiences').insert(SEED_EXPERIENCES.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('project_categories').insert(SEED_PROJECT_CATEGORIES.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('projects').insert(SEED_PROJECTS.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('education').insert(SEED_EDUCATION.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('certifications').insert(SEED_CERTIFICATIONS.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('languages').insert(SEED_LANGUAGES.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('contact_cards').insert(SEED_CONTACT_CARDS.map((r) => ({ ...r, status }))).throwOnError();
    await supabase.from('footer_links').insert(SEED_FOOTER_LINKS.map((r) => ({ ...r, status }))).throwOnError();

    // Skill groups + child items
    for (const grp of SEED_SKILL_GROUPS) {
      const { data: insertedGrp, error: grpErr } = await supabase
        .from('skill_groups')
        .insert({
          slug: grp.slug,
          title: grp.title,
          icon_key: grp.icon_key,
          position: grp.position,
          is_visible: true,
          status,
        })
        .select('id')
        .single();
      if (grpErr || !insertedGrp) throw grpErr;

      await supabase
        .from('skills')
        .insert(
          grp.items.map((name, idx) => ({
            group_id: insertedGrp.id,
            name,
            position: idx,
            is_visible: true,
            status,
          }))
        )
        .throwOnError();
    }

    // Runner scenarios + log lines
    for (const sc of SEED_RUNNER_SCENARIOS) {
      const { data: insertedSc, error: scErr } = await supabase
        .from('runner_scenarios')
        .insert({
          suite_key: sc.suite_key,
          tab_label: sc.tab_label,
          command: sc.command,
          typing_speed_ms: sc.typing_speed_ms,
          position: sc.position,
          is_visible: true,
          status,
        })
        .select('id')
        .single();
      if (scErr || !insertedSc) throw scErr;

      await supabase
        .from('runner_log_lines')
        .insert(
          sc.lines.map((line, idx) => ({
            scenario_id: insertedSc.id,
            line_type: line.line_type,
            text: line.text,
            position: idx,
            is_visible: true,
            status,
          }))
        )
        .throwOnError();
    }

    // Gallery items
    await supabase
      .from('gallery_items')
      .insert(
        galleryMediaIds.map((g) => ({
          title_alt: g.title_alt,
          dark_media_id: g.darkId,
          light_media_id: g.lightId,
          position: g.position,
          is_visible: true,
          status,
        }))
      )
      .throwOnError();
  }

  // Initial revision #1 with full published table snapshot so rollback always works
  const publishedSnapshot: Record<string, unknown[]> = {};
  for (const tbl of [...tableDeletes].reverse()) {
    const orderCol = tbl === 'site_sections' ? 'section_order' : 'position';
    const { data, error } = await supabase
      .from(tbl)
      .select('*')
      .eq('status', 'published')
      .order(orderCol, { ascending: true });
    if (error) throw error;
    publishedSnapshot[tbl] = data ?? [];
  }

  await supabase.from('revisions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('revisions').insert({
    version_number: 1,
    summary: 'Initial full portfolio seed migration from static repository',
    snapshot_json: publishedSnapshot,
    published_by: adminEmail,
  });

  console.log('\n=== MIGRATION REPORT (BEFORE vs AFTER) ===');
  console.table([
    { Section: 'Navigation Links', StaticCount: SEED_NAV_ITEMS.length, SeededPublished: SEED_NAV_ITEMS.length },
    { Section: 'Hero Stat Counters', StaticCount: SEED_HERO_STATS.length, SeededPublished: SEED_HERO_STATS.length },
    { Section: 'Tools Bar Items', StaticCount: SEED_TOOLS_BAR_ITEMS.length, SeededPublished: SEED_TOOLS_BAR_ITEMS.length },
    { Section: 'About Facts / Cards', StaticCount: `${SEED_ABOUT_FACTS.length} / ${SEED_ABOUT_CARDS.length}`, SeededPublished: `${SEED_ABOUT_FACTS.length} / ${SEED_ABOUT_CARDS.length}` },
    { Section: 'STLC Steps', StaticCount: SEED_STLC_STEPS.length, SeededPublished: SEED_STLC_STEPS.length },
    { Section: 'Skill Groups', StaticCount: SEED_SKILL_GROUPS.length, SeededPublished: SEED_SKILL_GROUPS.length },
    { Section: 'Experiences', StaticCount: SEED_EXPERIENCES.length, SeededPublished: SEED_EXPERIENCES.length },
    { Section: 'Projects (Total)', StaticCount: SEED_PROJECTS.length, SeededPublished: SEED_PROJECTS.length },
    { Section: 'Test Runner Suites', StaticCount: SEED_RUNNER_SCENARIOS.length, SeededPublished: SEED_RUNNER_SCENARIOS.length },
    { Section: 'Gallery Items (Dark+Light)', StaticCount: SEED_GALLERY_ITEMS.length, SeededPublished: galleryMediaIds.length },
    { Section: 'Education / Certs / Lang', StaticCount: `${SEED_EDUCATION.length} / ${SEED_CERTIFICATIONS.length} / ${SEED_LANGUAGES.length}`, SeededPublished: `${SEED_EDUCATION.length} / ${SEED_CERTIFICATIONS.length} / ${SEED_LANGUAGES.length}` },
    { Section: 'Contact Cards / Footer', StaticCount: `${SEED_CONTACT_CARDS.length} / ${SEED_FOOTER_LINKS.length}`, SeededPublished: `${SEED_CONTACT_CARDS.length} / ${SEED_FOOTER_LINKS.length}` },
  ]);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
