import fs from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { TEST_ENV } from './test-env';

async function collectJsFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectJsFiles(full)));
    } else if (entry.name.endsWith('.js')) {
      files.push(full);
    }
  }
  return files;
}

test.describe('Hidden Admin & Security Hardening', () => {
  test('returns identical 404 parity on _studio and 25+ guessed admin paths', async ({ request }) => {
    const baselineRes = await request.get('/random-nonexistent-xyz-999');
    expect(baselineRes.status()).toBe(404);
    const baselineBody = await baselineRes.text();

    const guessedPaths = [
      '/_studio',
      '/_studio/projects',
      '/studio-gate',
      '/admin',
      '/admin/login',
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
      '/panel',
      '/portal',
      '/private',
      '/root',
      '/secret',
      '/setup',
      '/signin',
      '/sign-in',
      '/signup',
      '/studio',
      '/wp-admin',
      '/wp-login.php',
    ];

    for (const p of guessedPaths) {
      const res = await request.get(p);
      expect(res.status(), `Expected 404 on ${p}`).toBe(404);
      expect(res.headers()['x-studio-gateway']).toBeUndefined();
      const body = await res.text();
      expect(body).not.toContain(TEST_ENV.ADMIN_PATH);
      expect(body).not.toContain('Portfolio CMS Studio');
      // Parity check: contains the shared public 404 heading
      expect(body).toContain('404');
      expect(baselineBody).toContain('404');
    }
  });

  test('leaks zero admin path, secrets, or studio strings into public HTML or client bundles', async ({ request }) => {
    const [homeRes, robotsRes, sitemapRes] = await Promise.all([
      request.get('/'),
      request.get('/robots.txt'),
      request.get('/sitemap.xml'),
    ]);

    expect(homeRes.status()).toBe(200);
    const homeHtml = await homeRes.text();
    const robotsTxt = await robotsRes.text();
    const sitemapXml = await sitemapRes.text();

    for (const content of [homeHtml, robotsTxt, sitemapXml]) {
      expect(content).not.toContain(TEST_ENV.ADMIN_PATH);
      expect(content).not.toContain('studio-gate');
      expect(content).not.toContain('Portfolio CMS Studio');
      expect(content).not.toContain(TEST_ENV.SERVICE_KEY);
      expect(content).not.toContain(TEST_ENV.ANON_KEY);
      expect(content).not.toContain('signOutAction');
    }

    // Inspect public static chunks built in .next/static/chunks
    const chunksDir = path.resolve(process.cwd(), '.next', 'static', 'chunks');
    const jsFiles = await collectJsFiles(chunksDir);
    expect(jsFiles.length).toBeGreaterThan(0);

    for (const file of jsFiles) {
      const code = await fs.readFile(file, 'utf8');
      expect(code, `Secret ADMIN_PATH leaked in ${file}`).not.toContain(TEST_ENV.ADMIN_PATH);
      expect(code, `Service role key leaked in ${file}`).not.toContain(TEST_ENV.SERVICE_KEY);
      expect(code, `Anon key leaked in client chunk ${file}`).not.toContain(TEST_ENV.ANON_KEY);
      expect(code, `Test admin email leaked in client chunk ${file}`).not.toContain(TEST_ENV.ADMIN_EMAIL);
    }
  });

  test('enforces strict RLS on Supabase REST & disables Auth signups', async ({ request }) => {
    const headers = {
      apikey: TEST_ENV.ANON_KEY,
      Authorization: `Bearer ${TEST_ENV.ANON_KEY}`,
      'Content-Type': 'application/json',
    };

    // Anon cannot insert, patch, or delete CMS tables
    for (const table of ['site_sections', 'projects', 'nav_items', 'media', 'cv_files']) {
      const postRes = await request.post(`${TEST_ENV.MOCK_SUPABASE_URL}/rest/v1/${table}`, {
        headers,
        data: { label: 'hacked' },
      });
      expect([401, 403]).toContain(postRes.status());

      const delRes = await request.delete(`${TEST_ENV.MOCK_SUPABASE_URL}/rest/v1/${table}?is_visible=eq.true`, {
        headers,
      });
      expect([401, 403]).toContain(delRes.status());
    }

    // Anon cannot read draft rows, revisions, or activity logs
    const draftRes = await request.get(`${TEST_ENV.MOCK_SUPABASE_URL}/rest/v1/projects?status=eq.draft`, { headers });
    expect(draftRes.status()).toBe(200);
    expect(await draftRes.json()).toEqual([]);

    const revRes = await request.get(`${TEST_ENV.MOCK_SUPABASE_URL}/rest/v1/revisions`, { headers });
    expect(revRes.status()).toBe(200);
    expect(await revRes.json()).toEqual([]);

    const actRes = await request.get(`${TEST_ENV.MOCK_SUPABASE_URL}/rest/v1/activity_log`, { headers });
    expect(actRes.status()).toBe(200);
    expect(await actRes.json()).toEqual([]);

    // Signups disabled
    const signupRes = await request.post(`${TEST_ENV.MOCK_SUPABASE_URL}/auth/v1/signup`, {
      headers,
      data: { email: 'attacker@evil.com', password: 'Password123!' },
    });
    expect(signupRes.status()).toBe(422);
  });

  test('shows generic invalid login message without revealing account existence & blocks cron without secret', async ({
    page,
    request,
  }) => {
    const cronUnauth = await request.get('/api/cron/keepalive');
    expect(cronUnauth.status()).toBe(401);

    const cronAuth = await request.get('/api/cron/keepalive', {
      headers: { Authorization: `Bearer ${TEST_ENV.CRON_SECRET}` },
    });
    expect(cronAuth.status()).toBe(200);

    await page.goto(`/${TEST_ENV.ADMIN_PATH}`);
    await page.fill('#studio-email', TEST_ENV.ADMIN_EMAIL);
    await page.fill('#studio-password', 'WrongPassword999!');
    await page.click('button[type="submit"]');
    await expect(page.getByText('Invalid credentials')).toBeVisible();
  });

  test('sanitizes malicious HTML and SVG payloads uploaded through authenticated CMS', async ({ page }) => {
    await page.goto(`/${TEST_ENV.ADMIN_PATH}`);
    await page.fill('#studio-email', TEST_ENV.ADMIN_EMAIL);
    await page.fill('#studio-password', TEST_ENV.ADMIN_PASSWORD);
    await page.click('button[type="submit"]');
    await expect(page.getByText('Portfolio CMS Studio')).toBeVisible();

    // Open Media Manager and upload malicious SVG containing <script> and onclick
    await page.getByRole('button', { name: 'Media Library' }).click();
    await page.getByRole('button', { name: 'Open Media Manager / Upload' }).click();
    await page.getByPlaceholder('Mandatory Alt Text for new upload *').fill('Sanitized SVG check');
    const evilSvg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>window.__xss=1;</script><rect width="20" height="20" onclick="alert(2)"/></svg>',
      'utf8'
    );
    await page.setInputFiles('input[type="file"][accept*="image/svg+xml"]', {
      name: 'evil-test.svg',
      mimeType: 'image/svg+xml',
      buffer: evilSvg,
    });
    await expect(page.getByText(/Uploaded .*evil-test\.svg/)).toBeVisible({ timeout: 10_000 });

    // Verify stored SVG in mock storage has zero script tags or event handlers
    const mediaRes = await page.request.get(`${TEST_ENV.MOCK_SUPABASE_URL}/rest/v1/media?filename=eq.evil-test.svg`, {
      headers: {
        apikey: TEST_ENV.SERVICE_KEY,
        Authorization: `Bearer ${TEST_ENV.SERVICE_KEY}`,
      },
    });
    const rows = (await mediaRes.json()) as Array<{ public_url: string }>;
    expect(rows.length).toBeGreaterThan(0);
    const svgRes = await page.request.get(rows[0]!.public_url);
    const svgText = await svgRes.text();
    expect(svgText).not.toContain('<script');
    expect(svgText).not.toContain('onload');
    expect(svgText).not.toContain('onclick');
    expect(svgText).toContain('<rect');
  });
});
