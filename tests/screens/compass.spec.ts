import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
test('the sky map turns with a phone compass, and says so when there is none', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-28T10:30:00+05:30') }); await page.goto('/sky'); await page.getByText('Around you', { exact: true }).click();
  await expect(page.locator('.obs-body[data-body=Sun]')).toBeVisible(); await page.locator('.obs-body[data-body=Sun]').click(); await expect(page.getByText(/South-east, \d+° high/).first()).toBeVisible();
  const before = await page.locator('.obs-body[data-body=Sun]').boundingBox(); await page.getByRole('button', { name: 'Use the phone compass' }).click();
  /* A Mac has no compass. This event is what Android sends when the phone points south-east (135 degrees). */
  await expect(async () => { /* phones send it many times a second */ await page.evaluate(() => dispatchEvent(new DeviceOrientationEvent('deviceorientationabsolute', { alpha: 225, beta: 0, gamma: 0, absolute: true }))); await expect(page.getByRole('status').getByText(/Hold the phone flat/)).toBeVisible({ timeout: 300 }); }).toPass({ timeout: 10_000 });
  await expect(page.getByText(/straight ahead|Turn (left|right) by/)).toBeVisible(); const after = await page.locator('.obs-body[data-body=Sun]').boundingBox(); expect(Math.hypot(after!.x - before!.x, after!.y - before!.y)).toBeGreaterThan(20);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await page.getByRole('button', { name: 'Stop the compass' }).click(); await page.getByRole('button', { name: 'Use the phone compass' }).click(); await page.clock.runFor(3500); await expect(page.getByText(/No compass was found here/)).toBeVisible();
});
