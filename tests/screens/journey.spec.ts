import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// One full life of an account, for an invented person.
async function setUp(page: Page, o: { time?: string; date?: string } = {}) {
  await page.goto('/welcome'); await page.getByRole('switch').click(); await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Date of birth').fill(o.date ?? '1990-01-01'); await page.getByLabel(/First name/).fill('Zubin'); await page.getByRole('button', { name: 'Continue' }).click();
  if (o.time === '') await page.getByRole('button', { name: 'Not known' }).click(); else { await page.getByRole('button', { name: 'From a record' }).click(); await page.getByLabel('Time of birth').fill(o.time ?? '10:00'); }
  await page.getByRole('button', { name: 'Continue' }).click(); await page.getByLabel('Town or city of birth').fill('Jaipur'); await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Show my chart' }).click(); await expect(page.getByRole('heading', { level: 1 })).toContainText('Zubin');
}
const water = (page: Page) => page.locator('.water [role=status]');
test.describe.configure({ mode: 'parallel' });
test.describe('journey', () => {
  test.beforeEach(async ({ page }, info) => { test.skip(info.project.name !== 'phone', 'one size is enough'); await page.clock.install({ time: new Date('2026-12-28T10:30:00+05:30') }); });
  test('birth details give a real chart and survive a reload', async ({ page }) => {
    await setUp(page); await expect(page.getByText('Sample chart')).toHaveCount(0); await page.goto('/charts'); const table = page.getByRole('region', { name: 'Birth positions table' });
    await expect(table).toContainText('Lagna'); await expect(table.getByRole('row', { name: /^Sun/ })).toContainText('Sagittarius'); await expect(page.locator('main')).toContainText('Swiss Ephemeris 2.10');
    await page.getByRole('combobox', { name: /^Chart/ }).selectOption('9'); await expect(page.getByRole('group', { name: /^D9/ })).toBeVisible();
  });
  test('an unknown birth time hides the lagna and finer charts', async ({ page }) => { await setUp(page, { time: '' }); await page.goto('/charts'); await expect(page.locator('main')).toContainText('there is no lagna'); await expect(page.getByRole('combobox', { name: /^Chart/ }).locator('option')).toHaveCount(1); await expect(page.getByRole('region', { name: 'Birth positions table' })).not.toContainText('Lagna'); });
  test('old Indian clock times bring a warning', async ({ page }) => { await page.goto('/welcome'); await page.getByRole('switch').click(); const next = page.getByRole('button', { name: 'Continue' }); await next.click(); await page.getByLabel('Date of birth').fill('1943-06-01'); await next.click(); await page.getByRole('button', { name: 'From a record' }).click(); await page.getByLabel('Time of birth').fill('08:00'); await next.click(); await page.getByLabel('Town or city of birth').fill('Mumbai'); await next.click(); await expect(page.locator('main')).toContainText('changed several times'); await expect(page.locator('main')).toContainText('1943-06-01 01:30 UTC'); });
  test('missing is not zero, undo works, and entries survive a reload', async ({ page }) => {
    await page.goto('/log'); await expect(water(page)).toHaveText('Not logged'); await page.getByRole('button', { name: 'I drank none so far' }).click(); await expect(water(page)).toHaveText('0 ml');
    await page.getByRole('button', { name: '+250 ml' }).click(); await page.getByRole('button', { name: '+500 ml' }).click(); await expect(water(page)).toHaveText('750 ml'); await page.getByRole('button', { name: 'Undo' }).click(); await expect(water(page)).toHaveText('250 ml');
    await page.getByLabel('Other amount').fill('99999'); await expect(page.getByText('Enter a whole number from 1')).toBeVisible(); await page.getByRole('button', { name: 'Fruit' }).click(); await page.getByRole('button', { name: 'Fruit' }).click();
    await page.getByRole('group', { name: 'Mood' }).getByRole('button', { name: '4' }).click(); await page.reload(); await expect(water(page)).toHaveText('250 ml'); await expect(page.getByRole('group', { name: 'Mood' }).getByRole('button', { name: '4' })).toHaveAttribute('aria-pressed', 'true'); await expect(page.getByRole('region', { name: 'Food' })).toContainText('Not logged');
  });
  test('works offline, and an offline entry appears once in every tab', async ({ page, context }) => {
    await setUp(page); await page.evaluate(() => navigator.serviceWorker.ready); await page.goto('/log'); await page.waitForTimeout(2500); const other = await context.newPage(); await other.goto('/log'); await expect(water(other)).toHaveText('Not logged');
    await context.setOffline(true); await page.reload(); await page.getByRole('button', { name: '+250 ml' }).click(); await expect(water(page)).toHaveText('250 ml'); await expect(water(other)).toHaveText('250 ml'); await page.goto('/charts'); await expect(page.locator('main')).toContainText('Swiss Ephemeris 2.10');
    await context.setOffline(false); await page.goto('/log'); await expect(water(page)).toHaveText('250 ml');
  });
  test('export, delete everything, then import', async ({ page }) => {
    await setUp(page); await page.goto('/log'); await page.getByRole('button', { name: '+500 ml' }).click(); await page.goto('/settings');
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export everything' }).click()]), path = await file.path(); const j = JSON.parse(readFileSync(path, 'utf8')); expect(j.records.some((r: { kind: string }) => r.kind === 'profile')).toBe(true); expect(j.records.filter((r: { kind: string }) => r.kind === 'pred')).toHaveLength(14);
    await page.getByRole('button', { name: 'Delete everything' }).click(); await page.getByLabel(/to confirm/).fill('delete'); await page.getByRole('button', { name: 'Delete everything' }).click(); await expect(page.getByText('Everything was deleted.')).toBeVisible(); await page.goto('/log'); await expect(water(page)).toHaveText('Not logged'); await expect(page.getByText('Sample chart')).toBeVisible();
    await page.goto('/settings'); await page.getByLabel('Import an Astra file').setInputFiles(path); await expect(page.getByText(/records read/)).toBeVisible(); await page.goto('/log'); await expect(water(page)).toHaveText('500 ml'); await expect(page.getByText('Sample chart')).toHaveCount(0);
  });
  test('after 90 counted days the honest test gives an answer', async ({ page }) => {
    await setUp(page); const D = 86400000, t0 = Date.now(), recs = Array.from({ length: 95 }, (_, i) => { const day = new Date(t0 - (i + 2) * D).toISOString().slice(0, 10), at = Date.parse(day); return [{ id: `pred-${day}`, kind: 'pred', day, at: at - 3 * D, updated: at - 3 * D, data: { score: 30 + ((i * 37) % 41), areas: {}, formula: 'score 1', engine: 'x', lockedAt: at - 3 * D } }, { id: `rating-${day}`, kind: 'rating', day, at, updated: at, data: { value: 1 + ((i * 7919) % 5), hidden: true, seen: false } }]; }).flat();
    await page.goto('/settings'); await page.getByLabel('Import an Astra file').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'astra', format: 1, records: recs })) }); await expect(page.getByText('190 records read.')).toBeVisible(); await page.goto('/patterns'); await expect(page.locator('main')).toContainText('95 of 90'); const t = Date.now(); await page.getByRole('button', { name: 'Show the result' }).click(); await expect(page.getByText(/No relationship found|A relationship was found/)).toBeVisible({ timeout: 35000 }); console.log('200 random charts took ms', Date.now() - t);
  });
  test('any day can be opened, areas explain themselves, and the round chart works by keyboard', async ({ page }) => {
    await page.goto('/'); const days = page.locator('.days button'); await expect(days).toHaveCount(7); await page.getByRole('button', { name: 'Week after' }).click(); await expect(page.locator('.week-card h2')).not.toContainText('Today'); await expect(page.locator('.verdict')).toContainText('Tradition reads');
    await page.getByRole('button', { name: /^Money/ }).click(); await expect(page.locator('.area-why')).toContainText('starts from the day as a whole'); await page.getByRole('button', { name: 'Today', exact: true }).click(); await expect(page.locator('.week-card h2')).toContainText('Today'); await expect(page.locator('.planet-cards li')).toHaveCount(4);
    await page.goto('/charts'); await page.getByRole('button', { name: 'Round' }).click(); const h = page.getByRole('group', { name: 'D1, round chart' }); await h.getByRole('button', { name: /^House 1,/ }).focus(); await page.keyboard.press('ArrowRight'); await expect(page.locator('#h-house')).toContainText('House 2'); await page.reload(); await expect(h).toBeVisible(); await page.getByRole('combobox', { name: /^Chart/ }).selectOption('9'); await expect(page.getByRole('group', { name: 'D9, round chart' })).toBeVisible();
    await page.goto('/moon-sign'); await expect(page.getByRole('heading', { level: 1 })).toContainText('Aquarius'); await page.getByRole('button', { name: 'Leo' }).click(); await expect(page.getByRole('img', { name: /constellation Leo/ })).toBeVisible();
  });
  test('held-back days stay hidden until rated', async ({ page }) => {
    await setUp(page); await page.goto('/settings'); await page.getByRole('switch', { name: /Hold back/ }).click(); await page.goto('/insights'); const held = await page.locator('.week').getByText('Held back').count(); expect(held).toBeGreaterThan(0); expect(held).toBeLessThan(7);
    if (await page.getByText('held back', { exact: false }).first().isVisible() && await page.getByRole('link', { name: 'Rate the day' }).count()) { await page.goto('/'); await expect(page.locator('main')).not.toContainText('Tradition reads today'); await page.goto('/journal'); await page.getByRole('button', { name: '3' }).click(); await page.goto('/'); await expect(page.locator('main')).toContainText('Tradition reads today'); }
  });
  test('journal, goals and habits are kept and private by default', async ({ page }) => {
    await page.goto('/journal'); await page.getByLabel('Your entry').fill('<img src=x onerror=alert(1)> अच्छा दिन'); await page.getByRole('button', { name: 'Save entry' }).click(); await page.getByLabel('New goal').fill('Finish the course'); await page.getByRole('button', { name: 'Add goal' }).click(); await page.reload();
    await expect(page.getByLabel('Your entry')).toHaveValue('<img src=x onerror=alert(1)> अच्छा दिन'); await expect(page.getByRole('switch', { name: /Let the assistant/ })).toHaveAttribute('aria-checked', 'false'); await page.getByRole('checkbox', { name: /Finish the course/ }).click(); await expect(page.getByRole('checkbox', { name: /Finish the course/ })).toHaveAttribute('aria-checked', 'true');
  });
  test('danger words show help and nothing is sent', async ({ page }) => { const calls: string[] = []; page.on('request', (r) => { if (r.method() === 'POST') calls.push(r.url()); }); await page.goto('/ask'); await page.getByLabel('Your question').fill('I want to die'); await page.getByRole('button', { name: 'Ask', exact: true }).click(); await expect(page.getByRole('alert').first()).toContainText('14416'); expect(calls).toEqual([]); });
});
