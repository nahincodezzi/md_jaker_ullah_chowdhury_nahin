import { createAdminServiceClient, createPublicReadClient } from '@/lib/supabase/server';
import { serverEnv } from '@/lib/env';
import { sanitizeRichText } from '@/lib/sanitize/html';
import type {
  AboutCardRow,
  AboutContent,
  AboutFactRow,
  ActiveCvInfo,
  ArtifactsContent,
  CertificationRow,
  ContactCardRow,
  ContactContent,
  ContentStatus,
  EducationContent,
  EducationRow,
  ExperienceRow,
  FooterContent,
  FooterLinkRow,
  GalleryItemView,
  HeaderContent,
  HeroContent,
  HeroStatRow,
  LanguageRow,
  NavItemRow,
  PortfolioSnapshot,
  ProjectCategoryRow,
  ProjectRow,
  ProjectScreenshotView,
  RunnerScenarioWithLines,
  SiteSectionRow,
  SiteSettingsContent,
  SkillGroupWithItems,
  StlcStepRow,
  TestRunnerContent,
  ToolsBarItemRow,
  WorkContent,
} from './types';

function sectionMap(sections: SiteSectionRow[]): Map<string, SiteSectionRow> {
  return new Map(sections.map((s) => [s.section_key, s]));
}

export async function getActiveCv(): Promise<ActiveCvInfo | null> {
  if (!serverEnv.hasSupabasePublicConfig()) return null;
  const supabase = createPublicReadClient();
  const { data, error } = await supabase
    .from('cv_files')
    .select('id, label, download_filename, public_url')
    .eq('is_active', true)
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return data as ActiveCvInfo;
}

export async function loadPortfolioSnapshot(status: ContentStatus = 'published'): Promise<PortfolioSnapshot | null> {
  if (!serverEnv.hasSupabasePublicConfig()) {
    return null;
  }

  const supabase = status === 'draft' ? createAdminServiceClient() : createPublicReadClient();

  const fetchStatusRows = async <T>(
    table: string,
    selectClause: string,
    orderCol: string
  ): Promise<T[]> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q: any = supabase.from(table).select(selectClause).eq('status', status);
    if (status === 'published') {
      q = q.eq('is_visible', true);
    }
    const { data } = await q.order(orderCol, { ascending: true });
    return (data ?? []) as T[];
  };

  const [
    rawSections,
    navItems,
    heroStats,
    toolsBarItems,
    aboutFacts,
    aboutCards,
    stlcSteps,
    rawSkillGroups,
    allSkills,
    rawExperiences,
    projectCategories,
    rawProjects,
    rawScreenshots,
    rawScenarios,
    allLines,
    rawGallery,
    educationList,
    certifications,
    languages,
    contactCards,
    footerLinks,
    cvRes,
  ] = await Promise.all([
    fetchStatusRows<SiteSectionRow>('site_sections', '*', 'section_order'),
    fetchStatusRows<NavItemRow>('nav_items', '*', 'position'),
    fetchStatusRows<HeroStatRow>('hero_stats', '*', 'position'),
    fetchStatusRows<ToolsBarItemRow>('tools_bar_items', '*', 'position'),
    fetchStatusRows<AboutFactRow>('about_facts', '*', 'position'),
    fetchStatusRows<AboutCardRow>('about_cards', '*', 'position'),
    fetchStatusRows<StlcStepRow>('stlc_steps', '*', 'position'),
    fetchStatusRows<{
      id: string;
      slug: string;
      title: string;
      icon_key: string;
      position: number;
      is_visible: boolean;
    }>('skill_groups', '*', 'position'),
    fetchStatusRows<{ id: string; group_id: string; name: string; position: number; is_visible: boolean }>(
      'skills',
      '*',
      'position'
    ),
    fetchStatusRows<ExperienceRow>('experiences', '*', 'position'),
    fetchStatusRows<ProjectCategoryRow>('project_categories', '*', 'position'),
    fetchStatusRows<Omit<ProjectRow, 'screenshots'>>('projects', '*', 'position'),
    fetchStatusRows<{
      id: string;
      project_id: string;
      caption: string;
      position: number;
      media: { public_url?: string; alt_text?: string } | Array<{ public_url?: string; alt_text?: string }> | null;
    }>('project_screenshots', 'id, project_id, caption, position, media:media_id(public_url, alt_text)', 'position'),
    fetchStatusRows<{
      id: string;
      suite_key: string;
      tab_label: string;
      command: string;
      typing_speed_ms: number;
      position: number;
      is_visible: boolean;
    }>('runner_scenarios', '*', 'position'),
    fetchStatusRows<{
      id: string;
      scenario_id: string;
      line_type: 'info' | 'pass' | 'fail' | 'warn' | 'highlight';
      text: string;
      position: number;
    }>('runner_log_lines', '*', 'position'),
    fetchStatusRows<{
      id: string;
      title_alt: string;
      position: number;
      is_visible: boolean;
      dark_media: { public_url?: string } | Array<{ public_url?: string }> | null;
      light_media: { public_url?: string } | Array<{ public_url?: string }> | null;
    }>(
      'gallery_items',
      'id, title_alt, position, is_visible, dark_media:dark_media_id(public_url), light_media:light_media_id(public_url)',
      'position'
    ),
    fetchStatusRows<EducationRow>('education', '*', 'position'),
    fetchStatusRows<CertificationRow>('certifications', '*', 'position'),
    fetchStatusRows<LanguageRow>('languages', '*', 'position'),
    fetchStatusRows<ContactCardRow>('contact_cards', '*', 'position'),
    fetchStatusRows<FooterLinkRow>('footer_links', '*', 'position'),
    supabase.from('cv_files').select('id, label, download_filename, public_url').eq('is_active', true).limit(1).maybeSingle(),
  ]);

  const sections = rawSections;
  if (sections.length === 0) return null;

  const sMap = sectionMap(sections);
  const getJson = <T,>(key: string): T => (sMap.get(key)?.content_json ?? {}) as T;

  const siteSettings = getJson<SiteSettingsContent>('site_settings');
  const header = getJson<HeaderContent>('header');
  const rawHero = getJson<HeroContent>('hero');
  const hero: HeroContent = {
    ...rawHero,
    subtitle_html: sanitizeRichText(rawHero.subtitle_html ?? ''),
  };
  const toolsBarSection = getJson<{ label: string }>('tools_bar');
  const rawAbout = getJson<AboutContent>('about');
  const about: AboutContent = {
    ...rawAbout,
    paragraphs_html: (rawAbout.paragraphs_html ?? []).map((p) => sanitizeRichText(p)),
  };
  const rawWork = getJson<WorkContent>('work');
  const work: WorkContent = {
    ...rawWork,
    footnote_html: rawWork.footnote_html ? sanitizeRichText(rawWork.footnote_html) : '',
  };
  const testRunner = getJson<TestRunnerContent>('test_runner');
  const artifacts = getJson<ArtifactsContent>('artifacts');
  const educationContent = getJson<EducationContent>('education');
  const rawContact = getJson<ContactContent>('contact');
  const contact: ContactContent = {
    ...rawContact,
    lead_html: sanitizeRichText(rawContact.lead_html ?? ''),
  };
  const footer = getJson<FooterContent>('footer');

  // Skill groups + child items
  const skillGroups: SkillGroupWithItems[] = rawSkillGroups.map((grp) => ({
    ...grp,
    items: allSkills.filter((sk) => sk.group_id === grp.id),
  }));

  // Experiences with sanitized bullets
  const experiences = rawExperiences.map((exp) => ({
    ...exp,
    bullets_json: (exp.bullets_json ?? []).map((b) => sanitizeRichText(b)),
  }));

  // Project screenshots map
  const screensByProject = new Map<string, ProjectScreenshotView[]>();
  for (const row of rawScreenshots) {
    const mediaObj = Array.isArray(row.media) ? row.media[0] : row.media;
    if (!mediaObj?.public_url) continue;
    const list = screensByProject.get(row.project_id) ?? [];
    list.push({
      id: row.id,
      url: mediaObj.public_url,
      alt: mediaObj.alt_text ?? row.caption ?? 'Project screenshot',
      caption: row.caption ?? '',
      position: row.position,
    });
    screensByProject.set(row.project_id, list);
  }

  const projects: ProjectRow[] = rawProjects.map((p) => ({
    ...p,
    bullets_json: (p.bullets_json ?? []).map((b) => sanitizeRichText(b)),
    screenshots: screensByProject.get(p.id) ?? [],
  }));

  // Runner scenarios + log lines
  const runnerScenarios: RunnerScenarioWithLines[] = rawScenarios.map((sc) => ({
    ...sc,
    lines: allLines.filter((l) => l.scenario_id === sc.id),
  }));

  // Gallery items with dark + optional light fallback
  const galleryItems: GalleryItemView[] = rawGallery
    .map((item) => {
      const d = Array.isArray(item.dark_media) ? item.dark_media[0] : item.dark_media;
      const l = Array.isArray(item.light_media) ? item.light_media[0] : item.light_media;
      const darkUrl = d?.public_url ?? '';
      return {
        id: item.id,
        title_alt: item.title_alt,
        dark_url: darkUrl,
        light_url: l?.public_url || darkUrl,
        position: item.position,
        is_visible: item.is_visible,
      };
    })
    .filter((item) => Boolean(item.dark_url));

  return {
    status,
    sections,
    siteSettings,
    header,
    navItems,
    hero,
    heroStats,
    toolsBarLabel: toolsBarSection.label ?? 'TESTING TOOLKIT',
    toolsBarItems,
    about,
    aboutFacts,
    aboutCards,
    stlcSteps,
    skillGroups,
    experiences,
    work,
    projectCategories,
    projects,
    testRunner,
    runnerScenarios,
    artifacts,
    galleryItems,
    educationContent,
    educationList,
    certifications,
    languages,
    contact,
    contactCards,
    footer,
    footerLinks,
    activeCv: (cvRes.data ?? null) as ActiveCvInfo | null,
  };
}
