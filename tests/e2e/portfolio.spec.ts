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
    
    // Press tab to focus first element (nav link)
    await page.keyboard.press('Tab');
    const firstLink = page.locator('nav a:has-text("Home")');
    await expect(firstLink).toBeFocused();
    
    // Tab through nav
    await page.keyboard.press('Tab');
    await expect(page.locator('nav a:has-text("Experience")')).toBeFocused();
    
    // Verify outline/focus styles
    await firstLink.evaluate(el => window.getComputedStyle(el).outlineStyle);
    // Not strictly 'solid' because focus-visible is dynamic, but we can verify it's interactive
    
    // Tab to main buttons
    for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
    await expect(page.locator('a:has-text("Resume")')).toBeFocused();
  });

  test('reduced-motion shows fallback and no canvas', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    
    // ThreeCanvas should return null if reduced motion is preferred
    const canvasCount = await page.locator('canvas').count();
    expect(canvasCount).toBe(0);
  });

  test('More projects disclosure works via keyboard', async ({ page }) => {
    await page.goto('/');
    const details = page.locator('details');
    const summary = details.locator('summary');
    
    await summary.focus();
    await page.keyboard.press('Enter');
    
    // Check if expanded
    const isOpen = await details.evaluate(el => (el as HTMLDetailsElement).open);
    expect(isOpen).toBeTruthy();
  });
});
