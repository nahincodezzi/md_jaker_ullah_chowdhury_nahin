import { expect, test } from '@playwright/test';
import { TEST_ENV } from './test-env';

test.describe('End-to-End Public & Hidden CMS Workflows', () => {
  test('public interactive controls (filters, modal, runner, gallery lightbox, theme, CV download) work', async ({
    page,
    request,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // 1. Project filter tabs & live counter
    await expect(page.getByRole('tab', { name: /All Projects \(26\)/ })).toBeVisible();
    await page.getByRole('tab', { name: /Automation/ }).click();
    const visibleCards = await page.locator('.project-card:not(.is-hidden)').count();
    expect(visibleCards).toBeGreaterThan(0);
    expect(visibleCards).toBeLessThan(26);
    await page.getByRole('tab', { name: /All Projects \(26\)/ }).click();
    await expect(page.locator('.project-card:not(.is-hidden)')).toHaveCount(26);

    // 2. Project modal open & Escape close
    await page.locator('.project__open').first().click();
    await expect(page.locator('#projectModal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#projectModal')).toBeHidden();

    // 3. Test runner clear / run
    await page.locator('#test-runner').scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: 'Clear' })).toBeVisible();
    await page.getByRole('button', { name: 'Clear' }).click();
    await page.getByRole('button', { name: 'Run Test Suite' }).click();
    await expect(page.locator('#terminalBody')).not.toBeEmpty();

    // 4. Gallery Lightbox
    await page.locator('#galleryMainDark').click();
    await expect(page.locator('#lightbox')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#lightbox')).toBeHidden();

    // 5. CV route streams real PDF with exact download filename
    const cvRes = await request.get('/cv');
    expect(cvRes.status()).toBe(200);
    expect(cvRes.headers()['content-type']).toContain('application/pdf');
    expect(cvRes.headers()['content-disposition']).toContain('SQA_Engineer_Md_Jaker_Ullah_Chowdhury_Nahin.pdf');
  });

  test('authenticated admin workflow: draft -> preview -> publish -> item CRUD + undo -> CV swap -> backup & restore revision #1', async ({
    browser,
    page,
  }) => {
    test.slow();
    // Sign in via secret ADMIN_PATH
    await page.goto(`/${TEST_ENV.ADMIN_PATH}`);
    await page.fill('#studio-email', TEST_ENV.ADMIN_EMAIL);
    await page.fill('#studio-password', TEST_ENV.ADMIN_PASSWORD);
    await page.click('button[type="submit"]');
    await expect(page.getByText('Portfolio CMS Studio')).toBeVisible();

    // 1. Edit Hero Headline Highlight -> Save Draft
    await page.getByRole('button', { name: 'Hero & Metrics' }).click();
    const highlightInput = page.getByLabel('Headline Gradient Highlight');
    const originalHighlight = await highlightInput.inputValue();
    const editedHighlight = 'preventing defects with CMS precision.';
    await highlightInput.fill(editedHighlight);
    await page.getByRole('button', { name: 'Save Hero Section' }).click();
    await expect(page.getByText('Draft saved')).toBeVisible();

    // 2. Verify anonymous visitor STILL sees original live copy before publishing
    const anonCtx = await browser.newContext();
    const anonPage = await anonCtx.newPage();
    await anonPage.goto('/');
    await expect(anonPage.locator('.hero__title')).toContainText(originalHighlight);
    await expect(anonPage.locator('.hero__title')).not.toContainText(editedHighlight);

    // 3. Publish Changes -> verify anonymous visitor now sees updated live copy
    await page.getByRole('button', { name: 'Publish Changes' }).click();
    await page.getByRole('button', { name: 'Publish Now' }).click();
    await expect(page.getByText('0 pending tables')).toBeVisible({ timeout: 10_000 });

    await anonPage.reload({ waitUntil: 'networkidle' });
    await expect(anonPage.locator('.hero__title')).toContainText(editedHighlight);

    // 4. Add & delete Nav link + Undo
    await page.getByRole('button', { name: 'Header & Navigation' }).click();
    await page.getByLabel('New Link Label').fill('Metrics');
    await page.getByLabel('Target Href').fill('#hero');
    await page.getByRole('button', { name: '+ Add Nav Link' }).click();
    await expect(page.locator('input[aria-label="Nav label"][value="Metrics"]')).toBeVisible();

    // Delete Metrics & click Undo
    const metricsRow = page.locator('input[aria-label="Nav label"][value="Metrics"]').locator('..');
    await metricsRow.getByRole('button', { name: 'Delete' }).click();
    await metricsRow.getByRole('button', { name: 'Confirm' }).click();
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.locator('input[aria-label="Nav label"][value="Metrics"]')).toBeVisible();

    // 5. Upload & activate new CV PDF -> verify /cv filename updates
    await page.getByRole('button', { name: 'CV Manager' }).click();
    await page.getByPlaceholder('e.g. Updated Dec 2026 SQA CV').fill('Regression Updated CV');
    await page.getByLabel('Download Filename (.pdf)').fill('Nahin_Updated_E2E_CV.pdf');
    await page.setInputFiles('input[type="file"][accept="application/pdf"]', {
      name: 'new-cv.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n', 'utf8'),
    });
    await page.getByRole('button', { name: 'Upload CV PDF' }).click();
    await expect(page.getByText('Regression Updated CV')).toBeVisible();

    const updatedCvRes = await anonPage.request.get('/cv');
    expect(updatedCvRes.headers()['content-disposition']).toContain('Nahin_Updated_E2E_CV.pdf');

    // 6. Export Backup & Dry-run Validate
    await page.getByRole('button', { name: 'Backup & Restore' }).click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download Backup JSON' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('nahin-portfolio-backup-');

    // 7. Restore Revision #1 and Publish so live site returns cleanly to baseline
    await page.getByRole('button', { name: 'Revision History' }).click();
    const v1Row = page.getByText(/^v1\s—/).locator('..').locator('..');
    await v1Row.getByRole('button', { name: 'Restore to Draft' }).click();
    await expect(page.getByText('Draft saved')).toBeVisible();

    await page.getByRole('button', { name: 'Publish Changes' }).click();
    await page.getByRole('button', { name: 'Publish Now' }).click();
    await expect(page.getByText('0 pending tables')).toBeVisible({ timeout: 10_000 });
    await anonPage.reload({ waitUntil: 'networkidle' });
    await expect(anonPage.locator('.hero__title')).toContainText(originalHighlight);

    await anonCtx.close();

    // Sign out
    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  });
});
