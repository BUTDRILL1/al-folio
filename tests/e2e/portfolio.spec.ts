import { test, expect } from '@playwright/test';

test.describe('Portfolio E2E', () => {
  test('loads without console errors or warnings', async ({ page }) => {
    const logs: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error' || msg.type() === 'warning') {
        logs.push(`[${msg.type()}] ${msg.text()}`);
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Ignore Next.js dev server specific warnings if necessary, but we should aim for zero
    expect(logs.filter(l => !l.includes('HMR') && !l.includes('Fast Refresh'))).toEqual([]);
  });

  test('no horizontal overflow at multiple breakpoints', async ({ page }) => {
    const viewports = [
      { width: 320, height: 600 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 },
      { width: 2560, height: 1440 },
    ];

    for (const v of viewports) {
      await page.setViewportSize(v);
      await page.goto('/');
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(overflow, `Overflow at width ${v.width}`).toBeFalsy();
    }
  });

  test('keyboard navigation and focus visibility', async ({ page }) => {
    await page.goto('/');
    
    // Focus document and Tab to focus first interactive element
    const firstLink = page.locator('nav a:has-text("Home")');
    await firstLink.focus();
    await expect(firstLink).toBeFocused();
    
    // Tab through nav
    await page.keyboard.press('Tab');
    await expect(page.locator('nav a:has-text("Experience")')).toBeFocused();
    
    // Tab to main action button (Resume)
    for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
    await expect(page.locator('a:has-text("Resume")').first()).toBeFocused();
  });

  test('reduced-motion shows fallback and no canvas', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    
    // Cinematic 2.5D operates with zero WebGL canvas
    const canvasCount = await page.locator('canvas').count();
    expect(canvasCount).toBe(0);
  });

  test('More projects disclosure works via keyboard', async ({ page }) => {
    await page.goto('/');
    const details = page.locator('details');
    const summary = details.locator('summary');
    
    await summary.scrollIntoViewIfNeeded();
    await summary.focus();
    await page.keyboard.press('Space');
    
    // Check if expanded
    const isOpen = await details.evaluate(el => (el as HTMLDetailsElement).open);
    expect(isOpen).toBeTruthy();
  });
});
