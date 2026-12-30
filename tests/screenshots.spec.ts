import { test, expect, type Page } from '@playwright/test';
import path from 'path';

// Writes the README images. Run with `npm run screenshots`
// (playwright.screenshots.config.ts); `npm test` skips this file.

const targets = [
  { route: '/', file: 'home.png' },
  { route: '/data', file: 'data.png' },
  { route: '/cumulative-recorder', file: 'cumulative-recorder.png' },
  { route: '/session-live', file: 'session-live.png' },
];

const outDir = path.join(__dirname, '..', 'docs', 'assets', 'screenshots');

// Press the lever on FI 15-s for four intervals: pause after each reinforcer,
// then press faster and faster until the next one.
async function pressThroughFourIntervals(page: Page) {
  const box = await page.locator('button[aria-pressed]').first().boundingBox();
  if (!box) throw new Error('no lever');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const start = Date.now();
  for (let interval = 0; interval < 4; interval += 1) {
    let elapsed = 5000;
    while (elapsed < 15300) {
      const wait = start + interval * 15400 + elapsed - Date.now();
      if (wait > 0) await page.waitForTimeout(wait);
      await page.mouse.down();
      await page.waitForTimeout(40);
      await page.mouse.up();
      elapsed += Math.max(260, 2400 - (elapsed - 5000) * 0.3);
    }
  }
}

test.describe('screenshots', () => {
  test('capture /sim', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/sim');
    await expect(page.getByText('WASM ready')).toBeVisible({ timeout: 15000 });
    await page.getByRole('button', { name: 'FI 15s' }).click();
    await pressThroughFourIntervals(page);
    // The chamber alone, without the navigation around it.
    await page.screenshot({
      path: path.join(outDir, 'sim.png'),
      clip: { x: 272, y: 76, width: 992, height: 724 },
    });
  });

  for (const { route, file } of targets) {
    test(`capture ${route}`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(500);
      await page.screenshot({
        path: path.join(outDir, file),
        fullPage: false,
      });
    });
  }
});
