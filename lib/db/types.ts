export type BadgeVariant = 'pass' | 'cyan';
export type ContentStatus = 'draft' | 'published';

export interface SiteSettingsContent {
  page_title: string;
  meta_description: string;
  og_title: string;
  og_description: string;
  og_image_url: string;
  theme_color_dark: string;
  theme_color_light: string;
  accent_dark: string;
  accent_light: string;
  default_theme: 'dark' | 'light' | 'system';
  scroll_progress_enabled: boolean;
  back_to_top_enabled: boolean;
  motion_bg_enabled: boolean;
  motion_bg_tokens: Array<{ t: string; k: 'pass' | 'code' | 'ink' }>;
  manifest_name: string;
}

export interface HeaderContent {
  brand_name: string;
  brand_aria_label: string;
  show_theme_toggle: boolean;
  cv_button_label: string;
  hire_button_label: string;
  hire_button_href: string;
}

export interface HeroContent {
  experience_pill: string;
  location_pill: string;
  eyebrow: string;
  headline_prefix: string;
  headline_highlight: string;
  subtitle_html: string;
  cta_primary_label: string;
  cta_primary_href: string;
  cta_cv_label: string;
  cta_secondary_label: string;
  cta_secondary_href: string;
  profile_image_url: string;
  profile_image_alt: string;
  release_status_label: string;
  release_status_badge: string;
}

export interface AboutContent {
  paragraphs_html: string[];
  facts_title: string;
}

export interface WorkContent {
  all_filter_label: string;
  footnote_html: string;
}

export interface TestRunnerContent {
  prompt_label: string;
  status_badge: string;
  hint_text: string;
  clear_button_label: string;
  run_button_label: string;
}

export interface ArtifactsContent {
  autoplay_enabled: boolean;
  autoplay_interval_ms: number;
}

export interface EducationContent {
  edu_eyebrow: string;
  edu_title_html: string;
  cert_eyebrow: string;
  cert_title_html: string;
  languages_label: string;
}

export interface ContactContent {
  availability_status: 'Available' | 'Busy' | 'Not looking';
  heading: string;
  lead_html: string;
  location_label: string;
}

export interface FooterContent {
  copyright_owner: string;
  role_title: string;
  tagline: string;
}

export interface SiteSectionRow {
  id: string;
  section_key: string;
  eyebrow: string;
  title_html: string;
  subtitle: string;
  section_order: number;
  is_visible: boolean;
  content_json: Record<string, unknown>;
}

export interface NavItemRow {
  id: string;
  label: string;
  href: string;
  position: number;
  is_visible: boolean;
}

export interface HeroStatRow {
  id: string;
  value_text: string;
  numeric_count: number | null;
  suffix: string;
  label: string;
  is_highlight: boolean;
  position: number;
  is_visible: boolean;
}

export interface ToolsBarItemRow {
  id: string;
  name: string;
  icon_key: string;
  position: number;
  is_visible: boolean;
}

export interface AboutFactRow {
  id: string;
  label: string;
  value: string;
  href: string | null;
  is_accent: boolean;
  position: number;
  is_visible: boolean;
}

export interface AboutCardRow {
  id: string;
  icon_key: string;
  title: string;
  description: string;
  position: number;
  is_visible: boolean;
}

export interface StlcStepRow {
  id: string;
  step_number: string;
  title: string;
  summary: string;
  detail_text: string;
  artifacts_json: string[];
  position: number;
  is_visible: boolean;
}

export interface SkillGroupWithItems {
  id: string;
  slug: string;
  title: string;
  icon_key: string;
  position: number;
  is_visible: boolean;
  items: Array<{ id: string; group_id: string; name: string; position: number; is_visible: boolean }>;
}

export interface ExperienceRow {
  id: string;
  role_title: string;
  company: string;
  company_note: string;
  location: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  bullets_json: string[];
  position: number;
  is_visible: boolean;
}

export interface ProjectCategoryRow {
  id: string;
  key: string;
  label: string;
  summary_label: string;
  position: number;
  is_visible: boolean;
}

export interface ProjectScreenshotView {
  id: string;
  url: string;
  alt: string;
  caption: string;
  position: number;
}

export interface ProjectRow {
  id: string;
  slug: string;
  code: string;
  category_key: string;
  title: string;
  subtitle: string;
  organization: string;
  badge_text: string;
  badge_variant: BadgeVariant;
  secondary_badge_text: string | null;
  secondary_badge_variant: BadgeVariant | null;
  is_featured: boolean;
  bullets_json: string[];
  cta_label: string;
  external_url: string | null;
  external_label: string | null;
  terminal_title: string | null;
  terminal_badge: string | null;
  terminal_command: string | null;
  terminal_rows_json: Array<{ key: string; value: string }>;
  modal_overview: string;
  modal_testing_json: string[];
  modal_tools_json: string[];
  modal_points_json: string[];
  screenshots: ProjectScreenshotView[];
  position: number;
  is_visible: boolean;
}

export interface RunnerScenarioWithLines {
  id: string;
  suite_key: string;
  tab_label: string;
  command: string;
  typing_speed_ms: number;
  position: number;
  is_visible: boolean;
  lines: Array<{
    id: string;
    line_type: 'info' | 'pass' | 'fail' | 'warn' | 'highlight';
    text: string;
    position: number;
  }>;
}

export interface GalleryItemView {
  id: string;
  title_alt: string;
  dark_url: string;
  light_url: string;
  position: number;
  is_visible: boolean;
}

export interface EducationRow {
  id: string;
  degree: string;
  institution: string;
  result_badge: string;
  badge_variant: BadgeVariant;
  year_label: string;
  position: number;
  is_visible: boolean;
}

export interface CertificationRow {
  id: string;
  name: string;
  issuer: string;
  year_label: string;
  credential_url: string | null;
  position: number;
  is_visible: boolean;
}

export interface LanguageRow {
  id: string;
  name: string;
  proficiency: string;
  badge_variant: BadgeVariant;
  position: number;
  is_visible: boolean;
}

export interface ContactCardRow {
  id: string;
  card_type: 'phone' | 'email' | 'github' | 'location' | 'custom';
  label: string;
  value: string;
  href: string | null;
  copy_value: string | null;
  enable_copy: boolean;
  status_badge: string | null;
  is_external: boolean;
  position: number;
  is_visible: boolean;
}

export interface FooterLinkRow {
  id: string;
  label: string;
  href: string;
  is_external: boolean;
  is_cv_download: boolean;
  position: number;
  is_visible: boolean;
}

export interface ActiveCvInfo {
  id: string;
  label: string;
  download_filename: string;
  public_url: string;
}

export interface PortfolioSnapshot {
  status: ContentStatus;
  sections: SiteSectionRow[];
  siteSettings: SiteSettingsContent;
  header: HeaderContent;
  navItems: NavItemRow[];
  hero: HeroContent;
  heroStats: HeroStatRow[];
  toolsBarLabel: string;
  toolsBarItems: ToolsBarItemRow[];
  about: AboutContent;
  aboutFacts: AboutFactRow[];
  aboutCards: AboutCardRow[];
  stlcSteps: StlcStepRow[];
  skillGroups: SkillGroupWithItems[];
  experiences: ExperienceRow[];
  work: WorkContent;
  projectCategories: ProjectCategoryRow[];
  projects: ProjectRow[];
  testRunner: TestRunnerContent;
  runnerScenarios: RunnerScenarioWithLines[];
  artifacts: ArtifactsContent;
  galleryItems: GalleryItemView[];
  educationContent: EducationContent;
  educationList: EducationRow[];
  certifications: CertificationRow[];
  languages: LanguageRow[];
  contact: ContactContent;
  contactCards: ContactCardRow[];
  footer: FooterContent;
  footerLinks: FooterLinkRow[];
  activeCv: ActiveCvInfo | null;
}
