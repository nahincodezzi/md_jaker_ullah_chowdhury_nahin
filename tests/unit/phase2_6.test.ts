import { describe, expect, it } from 'vitest';
import { sanitizeRichText, sanitizeSvg } from '@/lib/sanitize/html';
import { buildAdminCspHeader, buildPublicCspHeader, isBlockedGuessedAdminPath, matchSecretAdminPath } from '@/lib/security/admin-path';
import { computeProjectFilterStats, reorderByIndex } from '@/lib/utils/counts';
import {
  aboutCardSchema,
  aboutContentSchema,
  aboutFactSchema,
  artifactsContentSchema,
  certificationSchema,
  contactCardSchema,
  contactContentSchema,
  educationContentSchema,
  educationSchema,
  experienceSchema,
  footerContentSchema,
  footerLinkSchema,
  headerContentSchema,
  heroContentSchema,
  heroStatSchema,
  languageSchema,
  navItemSchema,
  projectCategorySchema,
  projectSchema,
  runnerLogLineSchema,
  runnerScenarioSchema,
  siteSettingsContentSchema,
  skillGroupSchema,
  skillItemSchema,
  stlcStepSchema,
  testRunnerContentSchema,
  toolsBarContentSchema,
  toolsBarItemSchema,
  workContentSchema,
} from '@/lib/validation/schemas';
import { SEED_EXPERIENCES, SEED_NAV_ITEMS, SEED_PROJECTS, SEED_PROJECT_CATEGORIES } from '@/supabase/seed-data';

describe('CMS Zod Validation Schemas (Sections 4.1–4.14)', () => {
  it('validates all singleton section schemas and rejects malformed values', () => {
    expect(
      siteSettingsContentSchema.safeParse({
        page_title: 'Portfolio',
        meta_description: 'SQA Engineer',
        og_title: 'Portfolio',
        og_description: 'SQA',
      }).success
    ).toBe(true);

    expect(
      headerContentSchema.safeParse({
        brand_name: 'Nahin',
        hire_button_href: 'javascript:alert(1)',
      }).success
    ).toBe(false);

    expect(
      heroContentSchema.safeParse({
        experience_pill: '1.7+ Years',
        location_pill: 'Dhaka',
        eyebrow: 'SQA',
        headline_prefix: 'Engineering',
        headline_highlight: 'quality',
        subtitle_html: '<strong>QA</strong>',
        cta_primary_label: 'Explore',
        cta_primary_href: '#work',
        cta_cv_label: 'CV',
        cta_secondary_label: 'Contact',
        cta_secondary_href: '#contact',
        profile_image_url: '/images/nahin.jpg',
        profile_image_alt: 'Nahin portrait',
        release_status_label: 'Release',
        release_status_badge: 'PASS',
      }).success
    ).toBe(true);

    expect(toolsBarContentSchema.safeParse({ label: 'QA STACK:' }).success).toBe(true);
    expect(aboutContentSchema.safeParse({ paragraphs_html: ['P1'], facts_title: 'Facts' }).success).toBe(true);
    expect(workContentSchema.safeParse({}).success).toBe(true);
    expect(testRunnerContentSchema.safeParse({ prompt_label: 'qa', status_badge: 'READY', hint_text: 'Select' }).success).toBe(true);
    expect(artifactsContentSchema.safeParse({ autoplay_enabled: true, autoplay_interval_ms: 500 }).success).toBe(false);
    expect(
      educationContentSchema.safeParse({
        edu_eyebrow: 'EDUCATION',
        edu_title_html: 'Academic',
        cert_eyebrow: 'CERTS',
        cert_title_html: 'Training',
      }).success
    ).toBe(true);
    expect(
      contactContentSchema.safeParse({
        availability_status: 'Available',
        heading: 'Hire me',
        lead_html: 'Message me',
      }).success
    ).toBe(true);
    expect(footerContentSchema.safeParse({ copyright_owner: 'Nahin', role_title: 'SQA Engineer' }).success).toBe(true);
  });

  it('validates all entity schemas including seed datasets', () => {
    for (const nav of SEED_NAV_ITEMS) {
      expect(navItemSchema.safeParse(nav).success).toBe(true);
    }
    for (const cat of SEED_PROJECT_CATEGORIES) {
      expect(projectCategorySchema.safeParse(cat).success).toBe(true);
    }
    for (const exp of SEED_EXPERIENCES) {
      expect(experienceSchema.safeParse(exp).success).toBe(true);
    }
    expect(SEED_PROJECTS.length).toBe(26);
    for (const proj of SEED_PROJECTS) {
      expect(projectSchema.safeParse(proj).success).toBe(true);
    }

    expect(heroStatSchema.safeParse({ value_text: '20+', numeric_count: 20, label: 'Systems', position: 0 }).success).toBe(true);
    expect(toolsBarItemSchema.safeParse({ name: 'Playwright', icon_key: 'code', position: 0 }).success).toBe(true);
    expect(aboutFactSchema.safeParse({ label: 'Location', value: 'Dhaka', position: 0 }).success).toBe(true);
    expect(aboutCardSchema.safeParse({ icon_key: 'shield', title: 'QA', description: 'Zero defects', position: 0 }).success).toBe(true);
    expect(stlcStepSchema.safeParse({ step_number: '01', title: 'Plan', summary: 'Scope', position: 0 }).success).toBe(true);
    expect(skillGroupSchema.safeParse({ slug: 'auto', title: 'Automation', icon_key: 'code', position: 0 }).success).toBe(true);
    expect(
      skillItemSchema.safeParse({
        group_id: '00000000-0000-4000-8000-000000000001',
        name: 'Pytest',
        position: 0,
      }).success
    ).toBe(true);
    expect(runnerScenarioSchema.safeParse({ suite_key: 'skyvat', tab_label: 'SkyVAT', command: 'pytest', position: 0 }).success).toBe(true);
    expect(
      runnerLogLineSchema.safeParse({
        scenario_id: '00000000-0000-4000-8000-000000000001',
        line_type: 'pass',
        text: 'OK',
        position: 0,
      }).success
    ).toBe(true);
    expect(educationSchema.safeParse({ degree: 'BSc', institution: 'UIU', result_badge: 'PASS', badge_variant: 'pass', position: 0 }).success).toBe(true);
    expect(certificationSchema.safeParse({ name: 'ISTQB', position: 0 }).success).toBe(true);
    expect(languageSchema.safeParse({ name: 'English', proficiency: 'Fluent', badge_variant: 'cyan', position: 0 }).success).toBe(true);
    expect(contactCardSchema.safeParse({ card_type: 'email', label: 'Email', value: 'a@b.com', position: 0 }).success).toBe(true);
    expect(footerLinkSchema.safeParse({ label: 'CV', href: '/cv', position: 0 }).success).toBe(true);
  });
});

describe('Security & Path Masking Rules', () => {
  it('blocks direct _studio and 25+ guessed admin paths identically', () => {
    const guessed = [
      '/_studio',
      '/_studio/login',
      '/admin',
      '/admin/settings',
      '/administrator',
      '/auth',
      '/backend',
      '/cms',
      '/config',
      '/console',
      '/control',
      '/controlpanel',
      '/cpanel',
      '/dashboard',
      '/edit',
      '/editor',
      '/login',
      '/log-in',
      '/manage',
      '/management',
      '/manager',
      '/mod',
      '/moderator',
      '/panel',
      '/portal',
      '/private',
      '/root',
      '/secret',
      '/setup',
      '/signin',
      '/sign-in',
      '/signup',
      '/sign-up',
      '/studio',
      '/superadmin',
      '/sysadmin',
      '/user',
      '/users',
      '/wp-admin',
      '/wp-login',
      '/wp-login.php',
    ];
    for (const p of guessed) {
      expect(isBlockedGuessedAdminPath(p)).toBe(true);
    }
    expect(isBlockedGuessedAdminPath('/')).toBe(false);
    expect(isBlockedGuessedAdminPath('/cv')).toBe(false);
  });

  it('requires exact 16+ char secret match for ADMIN_PATH and builds tight CSP headers', () => {
    const secret = 'n7QvX9kP2mL4rT8wZ3bC6dF1gH5jK9pQ';
    expect(matchSecretAdminPath(`/${secret}`, secret)).toBe('');
    expect(matchSecretAdminPath(`/${secret}/`, secret)).toBe('');
    expect(matchSecretAdminPath(`/${secret}/projects`, secret)).toBe('/projects');
    expect(matchSecretAdminPath(`/${secret}x`, secret)).toBeNull();
    expect(matchSecretAdminPath('/tooshort', 'tooshort')).toBeNull();

    const pubCsp = buildPublicCspHeader();
    expect(pubCsp).toContain("frame-ancestors 'none'");
    expect(pubCsp).not.toContain('studio');

    const admCsp = buildAdminCspHeader('abc123', 'https://example.supabase.co');
    expect(admCsp).toContain("'nonce-abc123'");
    expect(admCsp).toContain('https://example.supabase.co');
  });

  it('strips dangerous HTML/SVG payloads while allowing safe tags', () => {
    const dirty = '<p onclick="evil()"><strong>QA</strong> <img src=x onerror=alert(1)> <a href="javascript:void(0)">bad</a> <em>Highlight</em></p>';
    const clean = sanitizeRichText(dirty);
    expect(clean).toContain('<strong>QA</strong>');
    expect(clean).toContain('<em>Highlight</em>');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('javascript:');
    expect(clean).not.toContain('<img');

    const badSvg = '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject>x</foreignObject><a href="javascript:alert(1)"><text>hi</text></a></svg>';
    const svgRes = sanitizeSvg(badSvg);
    expect(svgRes.ok).toBe(true);
    if (svgRes.ok) {
      expect(svgRes.svg).not.toContain('foreignObject');
      expect(svgRes.svg).not.toContain('javascript:');
    }
  });
});

describe('Dynamic Counters & Array Reordering', () => {
  it('ignores hidden items when counting filters and reorders arrays accurately', () => {
    const stats = computeProjectFilterStats(
      [
        { key: 'gov', label: 'Gov', summaryLabel: 'gov portals' },
        { key: 'biz', label: 'Business', summaryLabel: 'business apps' },
      ],
      [
        { category_key: 'gov', is_visible: true },
        { category_key: 'gov', is_visible: false },
        { category_key: 'biz', is_visible: true },
      ],
      'All Work'
    );
    expect(stats.total).toBe(2);
    expect(stats.tabs.find((t) => t.key === 'gov')?.count).toBe(1);
    expect(stats.summaryText).toBe('1 gov portals, and 1 business apps.');

    const moved = reorderByIndex(
      [
        { id: 'a', position: 0 },
        { id: 'b', position: 1 },
        { id: 'c', position: 2 },
      ],
      0,
      2
    );
    expect(moved.map((x) => x.id)).toEqual(['b', 'c', 'a']);
    expect(moved.map((x) => x.position)).toEqual([0, 1, 2]);
  });
});
