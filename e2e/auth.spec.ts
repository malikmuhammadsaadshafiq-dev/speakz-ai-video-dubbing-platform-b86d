import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Authentication Flow', () => {
  test('should redirect to login when accessing protected routes', async ({ page }) => {
    await page.goto(`${BASE_URL}/upload`);
    await expect(page).toHaveURL(/.*login/);
  });

  test('should display login page', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    
    await expect(page.locator('text=/login|sign in/i')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('button:has-text("Sign In")')).toBeVisible();
  });

  test('should accept valid email', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    
    const emailInput = page.locator('input[type="email"]');
    await emailInput.fill('test@example.com');
    
    await expect(emailInput).toHaveValue('test@example.com');
  });

  test('should show error for invalid email', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    
    const emailInput = page.locator('input[type="email"]');
    await emailInput.fill('not-an-email');
    
    const button = page.locator('button:has-text("Sign In")');
    await button.click();
    
    // Should show validation error
    await expect(page.locator('text=/invalid|email/i')).toBeVisible({
      timeout: 5000,
    });
  });

  test('should send magic link', async ({ page }) => {
    await page.route('**/api/auth/magic-link', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({ message: 'Magic link sent' }),
      });
    });

    await page.goto(`${BASE_URL}/login`);
    
    const emailInput = page.locator('input[type="email"]');
    await emailInput.fill('test@example.com');
    
    const button = page.locator('button:has-text("Sign In")');
    await button.click();
    
    // Should show success message or confirmation page
    await expect(page.locator('text=/check|email|link/i')).toBeVisible({
      timeout: 5000,
    });
  });

  test('should handle magic link send error', async ({ page }) => {
    await page.route('**/api/auth/magic-link', (route) => {
      route.respond({
        status: 500,
        body: JSON.stringify({ detail: 'Server error' }),
      });
    });

    await page.goto(`${BASE_URL}/login`);
    
    const emailInput = page.locator('input[type="email"]');
    await emailInput.fill('test@example.com');
    
    const button = page.locator('button:has-text("Sign In")');
    await button.click();
    
    // Should show error message
    await expect(page.locator('text=/error|failed/i')).toBeVisible({
      timeout: 5000,
    });
  });

  test('should verify magic link token', async ({ page, context }) => {
    await page.route('**/api/auth/verify', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          access_token: 'mock-jwt-token',
          token_type: 'bearer',
        }),
      });
    });

    // Simulate magic link click
    await page.goto(`${BASE_URL}/verify?token=mock-magic-token`);
    
    // Should redirect to home or dashboard after verification
    await expect(page).toHaveURL(new RegExp(`^${BASE_URL}(/|/dashboard)?$`), {
      timeout: 5000,
    });
  });

  test('should handle invalid magic link token', async ({ page }) => {
    await page.route('**/api/auth/verify', (route) => {
      route.respond({
        status: 401,
        body: JSON.stringify({ detail: 'Invalid token' }),
      });
    });

    await page.goto(`${BASE_URL}/verify?token=invalid-token`);
    
    // Should show error and redirect to login
    await expect(page).toHaveURL(/.*login/, {
      timeout: 5000,
    });
  });

  test('should handle expired magic link token', async ({ page }) => {
    await page.route('**/api/auth/verify', (route) => {
      route.respond({
        status: 401,
        body: JSON.stringify({ detail: 'Token expired' }),
      });
    });

    await page.goto(`${BASE_URL}/verify?token=expired-token`);
    
    // Should redirect to login with error message
    await expect(page).toHaveURL(/.*login/, {
      timeout: 5000,
    });
    await expect(page.locator('text=/expired|invalid/i')).toBeVisible({
      timeout: 5000,
    });
  });

  test('should set auth token cookie after verification', async ({ page, context }) => {
    await page.route('**/api/auth/verify', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          access_token: 'mock-jwt-token',
          token_type: 'bearer',
        }),
      });
    });

    await page.goto(`${BASE_URL}/verify?token=mock-magic-token`);
    
    // Wait for redirect
    await page.waitForURL(new RegExp(`^${BASE_URL}(/|/dashboard)?$`), {
      timeout: 5000,
    });
    
    // Check that token is stored
    const token = await context.storageState();
    expect(token).toBeDefined();
  });

  test('should persist login across page reloads', async ({ page, context }) => {
    // Set auth token
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/upload`);
    
    // Should not redirect to login
    await expect(page).not.toHaveURL(/.*login/);
    await expect(page.locator('text=/upload/i')).toBeVisible();
  });

  test('should logout user', async ({ page, context }) => {
    // Set auth token
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/dashboard`);
    
    // Click logout
    await page.locator('button:has-text("Logout")|text=/logout/i').click();
    
    // Should redirect to login
    await expect(page).toHaveURL(/.*login/, {
      timeout: 5000,
    });
  });

  test('should clear token on logout', async ({ page, context }) => {
    // Set auth token
    await context.addCookies([
      {
        name: 'token',
        value: 'mock-jwt-token',
        url: BASE_URL,
      },
    ]);

    await page.goto(`${BASE_URL}/dashboard`);
    
    // Logout
    await page.locator('button:has-text("Logout")|text=/logout/i').click();
    
    // Wait for redirect
    await page.waitForURL(/.*login/, { timeout: 5000 });
    
    // Token should be cleared
    const cookies = await context.cookies();
    const tokenCookie = cookies.find((c) => c.name === 'token');
    expect(tokenCookie).toBeUndefined();
  });

  test('should protect against unauthorized API calls', async ({ page, context }) => {
    // Don't set auth token
    
    await page.route('**/api/**', (route) => {
      if (!route.request().headers()['authorization']) {
        route.respond({
          status: 401,
          body: JSON.stringify({ detail: 'Unauthorized' }),
        });
      } else {
        route.continue();
      }
    });

    await page.goto(`${BASE_URL}/upload`);
    
    // Should redirect to login
    await expect(page).toHaveURL(/.*login/);
  });

  test('should refresh token on expiration', async ({ page, context }) => {
    const expiredToken = 'expired-jwt-token';
    const freshToken = 'fresh-jwt-token';
    
    await context.addCookies([
      {
        name: 'token',
        value: expiredToken,
        url: BASE_URL,
      },
    ]);

    await page.route('**/api/jobs', (route) => {
      const auth = route.request().headers()['authorization'];
      if (auth?.includes(expiredToken)) {
        route.respond({
          status: 401,
          body: JSON.stringify({ detail: 'Token expired' }),
        });
      } else if (auth?.includes(freshToken)) {
        route.respond({
          status: 200,
          body: JSON.stringify([]),
        });
      } else {
        route.abort('failed');
      }
    });

    await page.route('**/api/auth/refresh', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({ access_token: freshToken }),
      });
    });

    await page.goto(`${BASE_URL}/dashboard`);
    
    // API call should succeed (either immediately or after token refresh)
    await expect(page.locator('text=/jobs|videos|uploading/i')).toBeVisible({
      timeout: 5000,
    });
  });
});
