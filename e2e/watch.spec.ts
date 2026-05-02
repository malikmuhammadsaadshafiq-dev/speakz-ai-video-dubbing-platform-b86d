import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Watch Page - Language Switching', () => {
  test.beforeEach(async ({ page, context }) => {
    // Mock auth
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);
  });

  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto(`${BASE_URL}/watch/job123`);
    await expect(page).toHaveURL(/.*login/);
  });

  test('should display video player', async ({ page }) => {
    await page.goto(`${BASE_URL}/watch/job123`);
    
    // Mock job API
    await page.route('**/api/jobs/job123', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          job_id: 'job123',
          status: 'done',
          video_url: 'https://example.com/video.mp4',
          source_language: 'en',
          dubbed_languages: ['es', 'fr'],
        }),
      });
    });

    await expect(page.locator('video')).toBeVisible({
      timeout: 5000,
    });
  });

  test('should show available languages', async ({ page }) => {
    await page.route('**/api/jobs/job123', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          job_id: 'job123',
          status: 'done',
          video_url: 'https://example.com/video.mp4',
          source_language: 'en',
          dubbed_languages: ['es', 'fr', 'de'],
        }),
      });
    });

    await page.goto(`${BASE_URL}/watch/job123`);
    
    await expect(page.locator('button:has-text("English")')).toBeVisible();
    await expect(page.locator('button:has-text("Spanish")')).toBeVisible();
    await expect(page.locator('button:has-text("French")')).toBeVisible();
    await expect(page.locator('button:has-text("German")')).toBeVisible();
  });

  test('should switch to Spanish audio', async ({ page }) => {
    await page.route('**/api/jobs/job123', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          job_id: 'job123',
          status: 'done',
          video_url: 'https://example.com/video.mp4',
          source_language: 'en',
          dubbed_languages: ['es'],
          audio_tracks: {
            en: 'https://example.com/audio_en.mp4',
            es: 'https://example.com/audio_es.mp4',
          },
        }),
      });
    });

    await page.goto(`${BASE_URL}/watch/job123`);
    
    // Click Spanish button
    await page.locator('button:has-text("Spanish")').click();
    
    // Verify Spanish is selected
    await expect(page.locator('button:has-text("Spanish")')).toHaveClass(/active|selected/);
    
    // Verify video continues playing with Spanish audio
    const video = page.locator('video');
    await expect(video).toBeVisible();
  });

  test('should switch to French audio', async ({ page }) => {
    await page.route('**/api/jobs/job123', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          job_id: 'job123',
          status: 'done',
          video_url: 'https://example.com/video.mp4',
          source_language: 'en',
          dubbed_languages: ['fr'],
          audio_tracks: {
            en: 'https://example.com/audio_en.mp4',
            fr: 'https://example.com/audio_fr.mp4',
          },
        }),
      });
    });

    await page.goto(`${BASE_URL}/watch/job123`);
    
    await page.locator('button:has-text("French")').click();
    
    await expect(page.locator('button:has-text("French")')).toHaveClass(/active|selected/);
  });

  test('should maintain playback position when switching languages', async ({ page }) => {
    await page.route('**/api/jobs/job123', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          job_id: 'job123',
          status: 'done',
          video_url: 'https://example.com/video.mp4',
          source_language: 'en',
          dubbed_languages: ['es', 'fr'],
        }),
      });
    });

    await page.goto(`${BASE_URL}/watch/job123`);
    
    const video = page.locator('video');
    
    // Simulate playback at 10 seconds
    await video.evaluate(() => {
      (document.querySelector('video') as HTMLVideoElement).currentTime = 10;
    });
    
    // Get current time before language switch
    const timeBeforeSwitch = await video.evaluate(() => {
      return (document.querySelector('video') as HTMLVideoElement).currentTime;
    });
    
    // Switch language
    await page.locator('button:has-text("Spanish")').click();
    
    // Get current time after switch
    const timeAfterSwitch = await video.evaluate(() => {
      return (document.querySelector('video') as HTMLVideoElement).currentTime;
    });
    
    // Time should be preserved (within 1 second tolerance for processing)
    expect(Math.abs(timeBeforeSwitch - timeAfterSwitch)).toBeLessThan(1);
  });

  test('should show loading state while switching languages', async ({ page }) => {
    await page.route('**/api/jobs/job123', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          job_id: 'job123',
          status: 'done',
          video_url: 'https://example.com/video.mp4',
          source_language: 'en',
          dubbed_languages: ['es'],
        }),
      });
    });

    // Mock slow audio switch
    await page.route('**/api/jobs/job123/audio/es', (route) => {
      setTimeout(() => {
        route.respond({
          status: 200,
          body: JSON.stringify({ url: 'https://example.com/audio_es.mp4' }),
        });
      }, 1000);
    });

    await page.goto(`${BASE_URL}/watch/job123`);
    
    await page.locator('button:has-text("Spanish")').click();
    
    // Should show loading indicator
    await expect(page.locator('text=/loading|buffering/i')).toBeVisible({
      timeout: 5000,
    });
  });

  test('should handle language switch error gracefully', async ({ page }) => {
    await page.route('**/api/jobs/job123', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          job_id: 'job123',
          status: 'done',
          video_url: 'https://example.com/video.mp4',
          source_language: 'en',
          dubbed_languages: ['es'],
        }),
      });
    });

    // Mock audio switch error
    await page.route('**/api/jobs/job123/audio/es', (route) => {
      route.abort('failed');
    });

    await page.goto(`${BASE_URL}/watch/job123`);
    
    await page.locator('button:has-text("Spanish")').click();
    
    // Should show error message
    await expect(page.locator('text=/error|failed/i')).toBeVisible({
      timeout: 5000,
    });
    
    // Video should revert to previous language
    await expect(page.locator('button:has-text("English")')).toHaveClass(/active|selected/);
  });

  test('should download dubbed video', async ({ page, context }) => {
    await page.route('**/api/jobs/job123', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          job_id: 'job123',
          status: 'done',
          video_url: 'https://example.com/video.mp4',
          source_language: 'en',
          dubbed_languages: ['es'],
        }),
      });
    });

    await page.goto(`${BASE_URL}/watch/job123`);
    
    // Listen for download
    const downloadPromise = page.waitForEvent('download');
    
    await page.locator('button:has-text("Download")').click();
    
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('job123');
  });

  test('should share video', async ({ page }) => {
    await page.route('**/api/jobs/job123', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          job_id: 'job123',
          status: 'done',
          video_url: 'https://example.com/video.mp4',
          source_language: 'en',
          dubbed_languages: ['es'],
        }),
      });
    });

    await page.goto(`${BASE_URL}/watch/job123`);
    
    await page.locator('button:has-text("Share")').click();
    
    // Should show share dialog or copy link feedback
    await expect(page.locator('text=/share|copied|link/i')).toBeVisible({
      timeout: 5000,
    });
  });

  test('should show subtitle toggle', async ({ page }) => {
    await page.route('**/api/jobs/job123', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          job_id: 'job123',
          status: 'done',
          video_url: 'https://example.com/video.mp4',
          source_language: 'en',
          dubbed_languages: ['es'],
          has_subtitles: true,
        }),
      });
    });

    await page.goto(`${BASE_URL}/watch/job123`);
    
    await expect(page.locator('button:has-text("Subtitles")')).toBeVisible();
    
    // Toggle subtitles
    await page.locator('button:has-text("Subtitles")').click();
    await expect(page.locator('track[kind="subtitles"]')).toHaveAttribute('default', '');
  });
});
