import { z } from 'zod';

// Reusable safe primitives (Zod v4)
export const safeHrefSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (val) => {
      if (val.startsWith('#') || val.startsWith('/')) return true;
      return /^(https?:|mailto:|tel:)/i.test(val);
    },
    { message: 'Link must be a safe http(s), mailto, tel, relative path, or #anchor URL.' }
  );

export const badgeVariantSchema = z.enum(['pass', 'cyan']);
export const statusSchema = z.enum(['draft', 'published']);

// Section singleton JSON content schemas
export const siteSettingsContentSchema = z.object({
  page_title: z.string().min(1),
  meta_description: z.string().min(1),
  og_title: z.string().min(1),
  og_description: z.string().min(1),
  og_image_url: z.string().default(''),
  theme_color_dark: z.string().default('#0A0E17'),
  theme_color_light: z.string().default('#F8FAFC'),
  accent_dark: z.string().default('#10B981'),
  accent_light: z.string().default('#0D9488'),
  default_theme: z.enum(['dark', 'light', 'system']).default('dark'),
  scroll_progress_enabled: z.boolean().default(true),
  back_to_top_enabled: z.boolean().default(true),
  motion_bg_enabled: z.boolean().default(false),
  motion_bg_tokens: z
    .array(
      z.object({
        t: z.string().min(1),
        k: z.enum(['pass', 'code', 'ink']),
      })
    )
    .default([]),
  manifest_name: z.string().default('Md Jaker Ullah Chowdhury Nahin — SQA Engineer'),
});

export const headerContentSchema = z.object({
  brand_name: z.string().min(1),
  brand_aria_label: z.string().default('Md Jaker Ullah Chowdhury Nahin — back to top'),
  show_theme_toggle: z.boolean().default(true),
  cv_button_label: z.string().default('CV'),
  hire_button_label: z.string().default('Hire me'),
  hire_button_href: safeHrefSchema.default('#contact'),
});

export const heroContentSchema = z.object({
  experience_pill: z.string().min(1),
  location_pill: z.string().min(1),
  eyebrow: z.string().min(1),
  headline_prefix: z.string().min(1),
  headline_highlight: z.string().min(1),
  subtitle_html: z.string().min(1),
  cta_primary_label: z.string().min(1),
  cta_primary_href: safeHrefSchema,
  cta_cv_label: z.string().min(1),
  cta_secondary_label: z.string().min(1),
  cta_secondary_href: safeHrefSchema,
  profile_image_url: z.string().min(1),
  profile_image_alt: z.string().min(1),
  release_status_label: z.string().min(1),
  release_status_badge: z.string().min(1),
});

export const toolsBarContentSchema = z.object({
  label: z.string().min(1),
});

export const aboutContentSchema = z.object({
  paragraphs_html: z.array(z.string().min(1)).min(1),
  facts_title: z.string().min(1),
});

export const workContentSchema = z.object({
  all_filter_label: z.string().default('All Projects'),
  footnote_html: z.string().default(''),
});

export const testRunnerContentSchema = z.object({
  prompt_label: z.string().min(1),
  status_badge: z.string().min(1),
  hint_text: z.string().min(1),
  clear_button_label: z.string().default('Clear'),
  run_button_label: z.string().default('Run Test Suite'),
});

export const artifactsContentSchema = z.object({
  autoplay_enabled: z.boolean().default(true),
  autoplay_interval_ms: z.number().int().min(1500).max(30000).default(6000),
});

export const educationContentSchema = z.object({
  edu_eyebrow: z.string().min(1),
  edu_title_html: z.string().min(1),
  cert_eyebrow: z.string().min(1),
  cert_title_html: z.string().min(1),
  languages_label: z.string().default('LANGUAGES:'),
});

export const contactContentSchema = z.object({
  availability_status: z.enum(['Available', 'Busy', 'Not looking']).default('Available'),
  heading: z.string().min(1),
  lead_html: z.string().min(1),
  location_label: z.string().default('Dhaka, Bangladesh'),
});

export const footerContentSchema = z.object({
  copyright_owner: z.string().min(1),
  role_title: z.string().min(1),
  tagline: z.string().default(''),
});

// Entity schemas
export const navItemSchema = z.object({
  id: z.uuid().optional(),
  label: z.string().trim().min(1),
  href: safeHrefSchema,
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const heroStatSchema = z.object({
  id: z.uuid().optional(),
  value_text: z.string().trim().min(1),
  numeric_count: z.number().int().min(0).nullable(),
  suffix: z.string().default(''),
  label: z.string().trim().min(1),
  is_highlight: z.boolean().default(false),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const toolsBarItemSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1),
  icon_key: z.string().trim().min(1),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const aboutFactSchema = z.object({
  id: z.uuid().optional(),
  label: z.string().trim().min(1),
  value: z.string().trim().min(1),
  href: safeHrefSchema.nullable().optional(),
  is_accent: z.boolean().default(false),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const aboutCardSchema = z.object({
  id: z.uuid().optional(),
  icon_key: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const stlcStepSchema = z.object({
  id: z.uuid().optional(),
  step_number: z.string().trim().min(1),
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  detail_text: z.string().default(''),
  artifacts_json: z.array(z.string()).default([]),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const skillGroupSchema = z.object({
  id: z.uuid().optional(),
  slug: z.string().trim().min(1),
  title: z.string().trim().min(1),
  icon_key: z.string().trim().min(1),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const skillItemSchema = z.object({
  id: z.uuid().optional(),
  group_id: z.uuid(),
  name: z.string().trim().min(1),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const experienceSchema = z.object({
  id: z.uuid().optional(),
  role_title: z.string().trim().min(1),
  company: z.string().trim().min(1),
  company_note: z.string().default(''),
  location: z.string().default(''),
  start_date: z.string().trim().min(1),
  end_date: z.string().trim().min(1),
  is_current: z.boolean().default(false),
  bullets_json: z.array(z.string().min(1)).default([]),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const projectCategorySchema = z.object({
  id: z.uuid().optional(),
  key: z.string().trim().min(1),
  label: z.string().trim().min(1),
  summary_label: z.string().default(''),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const terminalRowSchema = z.object({
  key: z.string().trim().min(1),
  value: z.string().trim().min(1),
});

export const projectSchema = z.object({
  id: z.uuid().optional(),
  slug: z.string().trim().min(1),
  code: z.string().trim().min(1),
  category_key: z.string().trim().min(1),
  title: z.string().trim().min(1),
  subtitle: z.string().trim().min(1),
  organization: z.string().trim().min(1),
  badge_text: z.string().trim().min(1),
  badge_variant: badgeVariantSchema,
  secondary_badge_text: z.string().nullable().optional(),
  secondary_badge_variant: badgeVariantSchema.nullable().optional(),
  is_featured: z.boolean().default(false),
  bullets_json: z.array(z.string().min(1)).default([]),
  cta_label: z.string().trim().min(1),
  external_url: safeHrefSchema.nullable().optional(),
  external_label: z.string().nullable().optional(),
  terminal_title: z.string().nullable().optional(),
  terminal_badge: z.string().nullable().optional(),
  terminal_command: z.string().nullable().optional(),
  terminal_rows_json: z.array(terminalRowSchema).default([]),
  modal_overview: z.string().default(''),
  modal_testing_json: z.array(z.string()).default([]),
  modal_tools_json: z.array(z.string()).default([]),
  modal_points_json: z.array(z.string()).default([]),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const runnerScenarioSchema = z.object({
  id: z.uuid().optional(),
  suite_key: z.string().trim().min(1),
  tab_label: z.string().trim().min(1),
  command: z.string().trim().min(1),
  typing_speed_ms: z.number().int().min(20).max(2000).default(220),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const runnerLogLineSchema = z.object({
  id: z.uuid().optional(),
  scenario_id: z.uuid(),
  line_type: z.enum(['info', 'pass', 'fail', 'warn', 'highlight']),
  text: z.string().min(1),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const educationSchema = z.object({
  id: z.uuid().optional(),
  degree: z.string().trim().min(1),
  institution: z.string().trim().min(1),
  result_badge: z.string().trim().min(1),
  badge_variant: badgeVariantSchema,
  year_label: z.string().default(''),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const certificationSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1),
  issuer: z.string().default(''),
  year_label: z.string().default(''),
  credential_url: safeHrefSchema.nullable().optional(),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const languageSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1),
  proficiency: z.string().trim().min(1),
  badge_variant: badgeVariantSchema,
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const contactCardSchema = z.object({
  id: z.uuid().optional(),
  card_type: z.enum(['phone', 'email', 'github', 'location', 'custom']),
  label: z.string().trim().min(1),
  value: z.string().trim().min(1),
  href: safeHrefSchema.nullable().optional(),
  copy_value: z.string().nullable().optional(),
  enable_copy: z.boolean().default(false),
  status_badge: z.string().nullable().optional(),
  is_external: z.boolean().default(false),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});

export const footerLinkSchema = z.object({
  id: z.uuid().optional(),
  label: z.string().trim().min(1),
  href: safeHrefSchema,
  is_external: z.boolean().default(false),
  is_cv_download: z.boolean().default(false),
  position: z.number().int().min(0),
  is_visible: z.boolean().default(true),
});
