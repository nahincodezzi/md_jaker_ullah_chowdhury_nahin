import { describe, expect, it } from 'vitest';
import { sanitizeRichText, sanitizeSvg } from '@/lib/sanitize/html';
import { isBlockedGuessedAdminPath, matchSecretAdminPath } from '@/lib/security/admin-path';
import { computeProjectFilterStats, reorderByIndex } from '@/lib/utils/counts';
import { projectSchema, safeHrefSchema } from '@/lib/validation/schemas';

describe('Phase 1 Security & Path Helpers', () => {
  it('blocks direct _studio and common guessed admin paths', () => {
    for (const path of [
      '/_studio',
      '/_studio/projects',
      '/admin',
      '/admin/login',
      '/login',
      '/dashboard',
      '/wp-admin',
      '/wp-login.php',
      '/cms',
      '/studio',
      '/panel',
      '/auth',
      '/console',
    ]) {
      expect(isBlockedGuessedAdminPath(path)).toBe(true);
    }

    expect(isBlockedGuessedAdminPath('/')).toBe(false);
    expect(isBlockedGuessedAdminPath('/cv')).toBe(false);
    expect(isBlockedGuessedAdminPath('/random-xyz')).toBe(false);
  });

  it('matches only exact 16+ char secret ADMIN_PATH segments', () => {
    const secret = 'k7Qm9xP2vL4nR8tW3yZ6bC1dF5gH8jK2';
    expect(matchSecretAdminPath(`/${secret}`, secret)).toBe('');
    expect(matchSecretAdminPath(`/${secret}/projects`, secret)).toBe('/projects');
    expect(matchSecretAdminPath(`/${secret}-fake`, secret)).toBeNull();
    expect(matchSecretAdminPath('/admin', secret)).toBeNull();
    expect(matchSecretAdminPath('/short', 'short')).toBeNull();
  });
});

describe('Sanitization & XSS Prevention', () => {
  it('strips script tags and javascript: links from rich text', () => {
    const clean = sanitizeRichText(
      'Hello <script>alert(1)</script><strong>Nahin</strong> <a href="javascript:alert(1)">bad</a> <a href="https://github.com/nahincodezzi">GitHub</a>'
    );
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('<strong>Nahin</strong>');
    expect(clean).toContain('href="https://github.com/nahincodezzi"');
    expect(clean).toContain('rel="noopener noreferrer"');
  });

  it('sanitizes SVGs by stripping script tags, event handlers, and external refs', () => {
    const dirtySvg =
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>evil()</script><rect width="10" height="10" onclick="hack()"/></svg>';
    const res = sanitizeSvg(dirtySvg);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.svg).not.toContain('<script');
      expect(res.svg).not.toContain('onload');
      expect(res.svg).not.toContain('onclick');
      expect(res.svg).toContain('<rect');
    }

    expect(sanitizeSvg('<html><body>not svg</body></html>').ok).toBe(false);
  });
});

describe('Validation Schemas & Computed Helpers', () => {
  it('validates safe URLs and rejects javascript: / data: URLs', () => {
    expect(safeHrefSchema.safeParse('https://github.com/nahincodezzi').success).toBe(true);
    expect(safeHrefSchema.safeParse('tel:+8801633518042').success).toBe(true);
    expect(safeHrefSchema.safeParse('#work').success).toBe(true);
    expect(safeHrefSchema.safeParse('javascript:alert(1)').success).toBe(false);
    expect(safeHrefSchema.safeParse('data:text/html,<script>').success).toBe(false);
  });

  it('validates project schema and computes filter counts dynamically', () => {
    const parsed = projectSchema.safeParse({
      slug: 'skyvat-api',
      code: 'AUTO-01',
      category_key: 'auto',
      title: 'SkyVAT API Automation',
      subtitle: 'Python · Pytest · Requests',
      organization: 'Codezzi (A SkyTech Venture)',
      badge_text: 'AUTOMATION PROJECT',
      badge_variant: 'pass',
      is_featured: true,
      bullets_json: ['169 endpoints across 46 modules'],
      cta_label: 'View Test Scope',
      position: 0,
      is_visible: true,
    });
    expect(parsed.success).toBe(true);

    const stats = computeProjectFilterStats(
      [
        { key: 'auto', label: 'Automation', summaryLabel: 'automation suites' },
        { key: 'biz', label: 'Business', summaryLabel: 'products' },
      ],
      [
        { category_key: 'auto', is_visible: true },
        { category_key: 'auto', is_visible: true },
        { category_key: 'biz', is_visible: true },
        { category_key: 'biz', is_visible: false },
      ]
    );
    expect(stats.total).toBe(3);
    expect(stats.tabs[0]?.displayLabel).toBe('All Projects (3)');
    expect(stats.tabs[1]?.displayLabel).toBe('Automation (2)');
    expect(stats.tabs[2]?.displayLabel).toBe('Business (1)');
    expect(stats.summaryText).toBe('2 automation suites, and 1 products.');
  });

  it('reorders items cleanly and normalizes 0-based positions', () => {
    const items = [
      { id: 'a', position: 0 },
      { id: 'b', position: 1 },
      { id: 'c', position: 2 },
    ];
    const moved = reorderByIndex(items, 2, 0);
    expect(moved.map((x) => `${x.id}:${x.position}`)).toEqual(['c:0', 'a:1', 'b:2']);
  });
});
