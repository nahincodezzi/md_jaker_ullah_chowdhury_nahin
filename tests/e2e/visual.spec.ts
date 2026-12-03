import fs from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const BREAKPOINTS = [1440, 1024, 768, 390] as const;

test.describe('Public Portfolio Visual Parity & Responsive Layout', () => {
  test('renders zero console/asset errors and zero horizontal overflow across breakpoints in dark & light themes', async ({
    page,
  }) => {
    test.slow();
    const outDir = path.resolve(process.cwd(), 'scratch', 'actual_nextjs');
    await fs.mkdir(outDir, { recursive: true });

    const consoleErrors: string[] = [];
    const failedResponses: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('/favicon')) {
        failedResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    for (const width of BREAKPOINTS) {
      await page.setViewportSize({ width, height: 900 });

      for (const theme of ['dark', 'light'] as const) {
        await page.addInitScript((t) => {
          localStorage.setItem('theme', t);
        }, theme);

        await page.goto('/', { waitUntil: 'networkidle' });
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        await page.waitForTimeout(400);

        const metrics = await page.evaluate(() => ({
          themeAttr: document.documentElement.getAttribute('data-theme'),
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          scrollHeight: document.body.scrollHeight,
          projectCardsCount: document.querySelectorAll('.project-card').length,
          brokenImages: [...document.querySelectorAll('img')]
            .filter((img) => img.offsetParent !== null && (!img.complete || img.naturalWidth === 0))
            .map((img) => img.src),
        }));

        expect(metrics.themeAttr, `Theme mismatch at ${width}px`).toBe(theme);
        expect(
          metrics.scrollWidth,
          `Horizontal overflow detected at ${width}px ${theme}`
        ).toBeLessThanOrEqual(metrics.innerWidth);
        expect(metrics.projectCardsCount).toBe(26);
        expect(metrics.brokenImages).toEqual([]);

        await page.screenshot({ path: path.join(outDir, `${width}_${theme}_top.png`) });

        await page.evaluate((y) => window.scrollTo(0, y), Math.round(metrics.scrollHeight * 0.45));
        await page.waitForTimeout(250);
        await page.screenshot({ path: path.join(outDir, `${width}_${theme}_mid.png`) });

        await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, metrics.scrollHeight - 900));
        await page.waitForTimeout(250);
        await page.screenshot({ path: path.join(outDir, `${width}_${theme}_bottom.png`) });
      }
    }

    // Modal capture at 1440 dark & light
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const theme of ['dark', 'light'] as const) {
      await page.addInitScript((t) => {
        localStorage.setItem('theme', t);
      }, theme);
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      await page.locator('.project__open').first().click();
      await expect(page.locator('#projectModal')).toBeVisible();
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(outDir, `1440_${theme}_modal.png`) });
      await page.keyboard.press('Escape');
      await expect(page.locator('#projectModal')).toBeHidden();
    }

    expect(consoleErrors, 'Browser console errors found').toEqual([]);
    expect(failedResponses, 'Failed network requests found').toEqual([]);
  });
});
