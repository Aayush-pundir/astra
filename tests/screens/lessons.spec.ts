import AxeBuilder from '@axe-core/playwright'; import { expect, test, type Page } from '@playwright/test';
const go = async (page: Page, path: string) => { await page.goto(path); await page.waitForFunction(() => !document.querySelector('main')?.textContent?.includes('Loading the ephemeris')); };
const fit = async (page: Page) => { expect.soft(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('main *')].filter((e) => !e.closest('.scroll,.sr,.space') && !(e instanceof SVGElement && e.ownerSVGElement)).map((e) => e.getBoundingClientRect().right))) - page.viewportSize()!.width, 'sideways overflow').toBeLessThanOrEqual(0); const a = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze(); expect.soft(a.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`)).toEqual([]); };
/** Answers every question with its first choice, by keyboard. */
const answer = async (page: Page) => { const all = page.getByRole('group', { name: /^Question \d+$/ }), n = await all.count(); expect(n).toBeGreaterThanOrEqual(3); for (let i = 0; i < n; i++) { await all.nth(i).getByRole('button').first().focus(); await page.keyboard.press('Enter'); await expect(all.nth(i).getByText(/^(Right|Not this one)\.$/)).toBeVisible(); } return n; };
test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-28T10:30:00+05:30') }); });
test('a lesson is read, practised, saved and practised again', async ({ page }) => {
  await go(page, '/lessons'); await expect(page.getByRole('heading', { name: 'Learn astrology' })).toBeVisible(); await expect(page.getByText('Not opened yet')).toHaveCount(16); await fit(page);
  await page.getByRole('button', { name: 'Begin the first lesson' }).click(); await expect(page.getByRole('heading', { level: 1, name: 'What is seen, what is believed' })).toBeFocused(); await expect(page.getByText('This is the invented sample chart.')).toBeVisible(); await fit(page);
  const n = await answer(page); await expect(page.getByText(new RegExp(`^\\d of ${n} right\\.$`))).toBeVisible(); await fit(page);
  await page.getByRole('button', { name: 'New questions' }).click(); await expect(page.getByText(/^(Right|Not this one)\.$/)).toHaveCount(0); await answer(page);
  await page.getByRole('button', { name: 'Next lesson' }).click(); await expect(page.getByRole('heading', { level: 1, name: 'The circle and its twelve signs' })).toBeVisible();
  await go(page, '/lessons'); await expect(page.getByText(new RegExp(`Practised, \\d of ${n} right`))).toHaveCount(1); await expect(page.getByText('Not opened yet')).toHaveCount(15); await expect(page.getByRole('button', { name: 'Go to the next lesson' })).toBeVisible();
});
test('words become flash cards only on a click', async ({ page }) => {
  await go(page, '/lessons'); await page.getByRole('button', { name: /^Open ?, The rising sign and the houses/ }).click(); await page.getByRole('button', { name: 'Add to flash cards' }).click(); await expect(page.getByText('In your flash cards.')).toBeVisible(); await expect(page.getByRole('button', { name: 'Add to flash cards' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Revise them under Learn' }).click(); await page.getByRole('button', { name: 'Cards' }).click(); await expect(page.getByText('What is the lagna?').first()).toBeVisible();
});
test('every lesson opens and fits', async ({ page }) => {
  test.setTimeout(180_000); await go(page, '/lessons'); const open = page.getByRole('button', { name: /^Open ?, / }); await expect(open).toHaveCount(16);
  for (let i = 0; i < 16; i++) { await open.nth(i).click(); await expect(page.getByText(`Lesson ${i + 1} of 16`)).toBeVisible(); await expect(page.getByRole('group', { name: /^Question \d+$/ }).first()).toBeVisible(); await fit(page); await page.getByRole('button', { name: 'All lessons' }).click(); }
});
