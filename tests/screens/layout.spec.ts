import { expect, test, type Page } from '@playwright/test';
// Where things are: astrology first, tasks folded below, and nothing lost on the way.
const EVERY = ['/', '/insights', '/charts', '/moon-sign', '/sky', '/timeline', '/work', '/days', '/log', '/journal', '/ask', '/patterns', '/systems', '/calendar', '/direction', '/learn', '/money', '/trips', '/notes', '/vault', '/people', '/health', '/inbox', '/forecasts', '/study', '/astrologer', '/timing', '/birthtime', '/prashna', '/muhurta', '/match', '/proof', '/lessons', '/library', '/settings', '/welcome'];
const ready = (page: Page) => page.waitForFunction(() => { const t = document.querySelector('main')?.textContent; return !!t && !t.includes('Loading the ephemeris'); }), top = async (page: Page, s: string) => (await page.locator(s).first().boundingBox())!.y;
test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-28T10:30:00+05:30') }); });
test('Today answers first and keeps tasks folded below', async ({ page }) => {
  await page.goto('/'); await ready(page); await expect(page.locator('.verdict')).toContainText('Tradition reads today'); await expect(page.locator('.key-times')).toContainText('Rahu Kaal'); await expect(page.locator('.flow')).toBeHidden(); expect(await top(page, '.verdict')).toBeLessThan(await top(page, '.record')); expect(await top(page, '.rings')).toBeLessThan(page.viewportSize()!.height - 200);
  await page.locator('.record > summary').press('Enter'); await expect(page.locator('.flow')).toBeVisible(); await expect(page.locator('.water')).toBeVisible(); await page.waitForTimeout(400); await page.reload(); await ready(page); await expect(page.locator('.flow')).toBeVisible();
  await page.locator('.record > summary').click(); await expect(page.locator('.flow')).toBeHidden(); await page.waitForTimeout(400); await page.reload(); await ready(page); await expect(page.locator('.flow')).toBeHidden();
});
test('every page can be reached by links from Today', async ({ page }) => {
  test.setTimeout(90_000); await page.goto('/'); await ready(page); const seen = new Set<string>(), links = () => page.evaluate(() => [...document.querySelectorAll('nav a, dialog a, main a')].map((a) => new URL((a as HTMLAnchorElement).href).pathname));
  for (const l of await links()) seen.add(l); for (const p of ['/timing', '/astrologer', '/proof']) { expect(seen).toContain(p); await page.goto(p); await ready(page); for (const l of await links()) seen.add(l); } expect(EVERY.filter((p) => !seen.has(p))).toEqual([]);
});
test('phone tabs, More order, and Log in two taps', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'the side list replaces the tabs'); await page.goto('/sky'); await ready(page); await expect(page.locator('.tabs a')).toHaveText(['Today', 'Kundli', 'Sky', 'Timing', 'Ask']);
  await page.getByRole('button', { name: 'More' }).click(); await expect(page.locator('.sheet h2')).toHaveText(['Your astrologer', 'Astrology', 'Keep', 'Plan', 'Look back']); await page.locator('.sheet').getByRole('link', { name: 'Log', exact: true }).click(); await expect(page).toHaveURL(/\/log$/); await expect(page.locator('.sheet')).toBeHidden();
});
test('old addresses open their page inside its hub', async ({ page }) => {
  for (const [p, hub, h1] of [['/timeline', 'Timing pages', 'Timeline'], ['/systems', 'Timing pages', 'Other methods'], ['/prashna', 'Ways to ask', 'Ask a question'], ['/ask', 'Ways to ask', 'Ask'], ['/forecasts', 'Checking pages', 'Forecast check'], ['/patterns', 'Checking pages', 'Patterns']]) { await page.goto(p); await ready(page); await expect(page.locator('h1')).toHaveText(h1); const nav = page.getByRole('navigation', { name: hub }); await expect(nav.getByRole('link')).toHaveCount(3); await expect(nav.locator('[aria-current=page]')).toHaveCount(1); }
});
test('language can be changed on Welcome and on Today', async ({ page }) => {
  await page.goto('/welcome'); await ready(page); await page.getByRole('button', { name: 'Hinglish' }).click(); await expect(page.locator('html')).toHaveAttribute('lang', 'hi-Latn'); await page.waitForTimeout(400); await page.goto('/'); await expect(page.locator('html')).toHaveAttribute('lang', 'hi-Latn'); await page.locator('.hello select').selectOption('hi'); await expect(page.locator('html')).toHaveAttribute('lang', 'hi'); await page.locator('.hello select').selectOption('en'); await expect(page.getByRole('heading', { level: 1 })).toContainText('Good');
});
test('the sample is always marked, and leads to birth details', async ({ page }) => { for (const p of ['/', '/charts', '/astrologer']) { await page.goto(p); await expect(page.locator('.sample')).toContainText('Sample chart'); await expect(page.locator('.sample')).toContainText('Invented person'); } await page.locator('.sample').click(); await expect(page).toHaveURL(/welcome/); });
test('the components page is not in the built app', async ({ page }) => { test.skip(!!process.env.DEV, 'it exists in development'); const r = await page.goto('/design'); expect(r!.status()).toBe(404); await expect(page.locator('h1')).toHaveText('Nothing here'); });
