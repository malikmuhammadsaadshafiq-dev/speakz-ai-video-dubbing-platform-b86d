import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Upload Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto(`${BASE_URL}/upload`);
    await expect(page).toHaveURL(/.*login/);
  });

  test('should display upload form when authenticated', async ({ page, context }) => {
    // Mock auth token
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/upload`);
    await expect(page.locator('input[type="file"]')).toBeVisible();
  });

  test('should select video file', async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/upload`);
    
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/sample-5s.mp4');
    
    // Verify file is selected
    await expect(page.locator('text=sample-5s.mp4')).toBeVisible();
  });

  test('should select source language', async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/upload`);
    
    await page.locator('select#sourceLanguage').selectOption('en');
    await expect(page.locator('select#sourceLanguage')).toHaveValue('en');
  });

  test('should select target languages', async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/upload`);
    
    await page.locator('input[value="es"]').check();
    await page.locator('input[value="fr"]').check();
    
    await expect(page.locator('input[value="es"]')).toBeChecked();
    await expect(page.locator('input[value="fr"]')).toBeChecked();
  });

  test('should submit upload form', async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/upload`);
    
    // Select file
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/sample-5s.mp4');
    
    // Select languages
    await page.locator('select#sourceLanguage').selectOption('en');
    await page.locator('input[value="es"]').check();
    
    // Submit
    const submitBtn = page.locator('button:has-text("Upload")');
    await submitBtn.click();
    
    // Should show success or redirect to jobs page
    await expect(page.locator('text=/success|processing|queued/i')).toBeVisible({
      timeout: 5000,
    });
  });

  test('should show error on upload failure', async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/upload`);
    
    // Mock API error
    await page.route('**/api/jobs/upload', (route) => {
      route.abort('failed');
    });
    
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/sample-5s.mp4');
    
    await page.locator('select#sourceLanguage').selectOption('en');
    await page.locator('button:has-text("Upload")').click();
    
    // Should show error message
    await expect(page.locator('text=/error|failed/i')).toBeVisible({
      timeout: 5000,
    });
  });

  test('should validate file type', async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/upload`);
    
    const fileInput = page.locator('input[type="file"]');
    // Try to select wrong file type - this may be prevented by HTML accept attribute
    // or by client-side validation
    const acceptAttr = await fileInput.getAttribute('accept');
    expect(acceptAttr).toContain('video');
  });

  test('should show plan limit warning', async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    // Mock API response indicating plan limit exceeded
    await page.route('**/api/plans/check', (route) => {
      route.respond({
        status: 429,
        body: JSON.stringify({ detail: 'Monthly limit exceeded' }),
      });
    });

    await page.goto(`${BASE_URL}/upload`);
    
    await expect(page.locator('text=/limit|exceeded/i')).toBeVisible({
      timeout: 5000,
    });
  });

  test('should display upload progress', async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/upload`);
    
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/sample-5s.mp4');
    
    await page.locator('select#sourceLanguage').selectOption('en');
    
    // Mock slow upload
    await page.route('**/api/jobs/upload', (route) => {
      setTimeout(() => {
        route.respond({
          status: 201,
          body: JSON.stringify({ job_id: 'job123', status: 'queued' }),
        });
      }, 2000);
    });
    
    await page.locator('button:has-text("Upload")').click();
    
    // Should show progress indicator
    await expect(page.locator('text=/uploading|progress/i')).toBeVisible({
      timeout: 5000,
    });
  });
});
