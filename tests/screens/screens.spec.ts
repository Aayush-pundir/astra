import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/insights', '/charts', '/moon-sign', '/sky', '/planets/saturn', '/planets/rahu', '/timeline', '/work', '/days', '/log', '/journal', '/ask', '/patterns', '/systems', '/calendar', '/direction', '/learn', '/money', '/trips', '/notes', '/vault', '/people', '/health', '/inbox', '/forecasts', '/study', '/astrologer', '/timing', '/birthtime', '/prashna', '/muhurta', '/match', '/proof', '/lessons', '/library', '/settings', '/welcome', '/design'];
for (const path of PAGES) {
  test(`renders ${path}`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.clock.install({ time: new Date('2026-12-28T10:30:00+05:30') }); await page.goto(path); await page.waitForFunction(() => !document.querySelector('main')?.textContent?.includes('Loading the ephemeris')); await page.waitForLoadState('networkidle'); await page.waitForTimeout(900);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${info.project.name}${path === '/' ? '-today' : path.replaceAll('/', '-')}.png`, fullPage: true });
    expect.soft(errors, 'page errors').toEqual([]);
    expect.soft(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll("main *")].filter((e) => !e.closest(".scroll,.sr,.space") && !(e instanceof SVGElement && e.ownerSVGElement)).map((e) => e.getBoundingClientRect().right))) - page.viewportSize()!.width, 'sideways overflow').toBeLessThanOrEqual(0);
    await expect.soft(page.locator('h1')).toHaveCount(1);
    const small = await page.evaluate(() => [...document.querySelectorAll('button,select,input,main a.btn,nav a')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 43.5 || r.height < 43.5); }).map((e) => `${e.tagName} ${e.textContent?.slice(0, 20)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
    expect.soft(small, 'touch targets under 44px').toEqual([]);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect.soft(axe.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`), 'axe').toEqual([]);
  });
}
