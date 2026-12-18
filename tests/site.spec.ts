import { expect, test, type Page } from '@playwright/test';
import en from '../src/i18n/en.json' with { type: 'json' };
import es from '../src/i18n/es.json' with { type: 'json' };
import he from '../src/i18n/he.json' with { type: 'json' };

const pages = [
  { locale: 'en', path: '/', copy: en, dir: 'ltr' },
  { locale: 'es', path: '/es/', copy: es, dir: 'ltr' },
  { locale: 'he', path: '/he/', copy: he, dir: 'rtl' },
] as const;

const isDesktop = (page: Page) => (page.viewportSize()?.width ?? 0) > 900;

/** Scrolls through the page so lazy images load and scroll-triggered content runs. */
async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(40);
  }
}

for (const { locale, path, copy, dir } of pages) {
  test.describe(`${locale} page`, () => {
    test('renders the copy from its dictionary, in order', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('html')).toHaveAttribute('dir', dir);
      await expect(page).toHaveTitle(copy.meta.title);
      await expect(page.locator('.hero h1')).toContainText(copy.hero.line1);
      await expect(page.locator('.hero h1 .b')).toContainText(copy.hero.line2);

      // Section order from the design.
      const order = await page.locator('main > section').evaluateAll((els) =>
        els.map((el) => el.id || el.className.split(' ')[0]),
      );
      expect(order).toEqual(['app', 'tech', 'how', 'diff', 'kit', 'villas', 'inc', 'contact']);
      await expect(page.locator('.ca')).toHaveCount(4);
      await expect(page.locator('.tbl .tr:not(.hd)')).toHaveCount(copy.diff.rows.length);
      await expect(page.locator('.inc li')).toHaveCount(copy.included.items.length);
      await expect(page.locator('.giant')).toHaveAttribute('aria-label', 'kept.');
    });

    test('keeps the villas section and its links hidden', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('#villas')).toHaveAttribute('hidden', '');
      await expect(page.locator('#villas .slide')).toHaveCount(3);
      for (const link of await page.locator('a[href="#villas"]').all()) await expect(link).toBeHidden();
    });

    test('links to WhatsApp instead of a contact form', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('form')).toHaveCount(0);
      const demo = page.locator('a.demo-wa');
      await expect(demo).toHaveAttribute('href', 'https://wa.me/50686626700');
      await expect(demo).toHaveText(copy.app.demo);
      const contact = page.locator('a.wa-ic');
      await expect(contact).toHaveAttribute('href', 'https://wa.me/50672502807');
      await expect(contact).toHaveAttribute('aria-label', copy.contact.whatsapp);
    });

    test('switches language', async ({ page }) => {
      await page.goto(path);
      const switcher = page.locator('.langs a');
      await expect(switcher).toHaveCount(3);
      await expect(page.locator('.langs a[aria-current="page"]')).toHaveAttribute('lang', locale);
      expect(await switcher.evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual(['/', '/es/', '/he/']);
    });

    test('has no horizontal overflow and every photo loads', async ({ page }) => {
      await page.goto(path);
      await scrollThrough(page);
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      const broken = await page
        .locator('main img:visible, .hero img')
        .evaluateAll((imgs) => (imgs as HTMLImageElement[]).filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src));
      expect(broken).toEqual([]);
    });

    test('labels icon-only controls and shows a focus ring', async ({ page }) => {
      await page.goto(path);
      const unlabelled = await page.locator('a:visible, button:visible').evaluateAll((els) =>
        els.filter((el) => !el.textContent?.trim() && !el.getAttribute('aria-label')).map((el) => el.outerHTML.slice(0, 80)),
      );
      expect(unlabelled).toEqual([]);
      await page.keyboard.press('Tab');
      const outline = await page.evaluate(() => getComputedStyle(document.activeElement as Element).outlineStyle);
      expect(outline).not.toBe('none');
    });
  });
}

test.describe('motion', () => {
  test('smooth-scrolls with Lenis and pins the owner app for 900px on desktop only', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/lenis/);
    await expect(page.locator('.hero-in')).toBeVisible();
    const pin = page.locator('.pin-spacer');
    if (isDesktop(page)) {
      const extra = await pin.evaluate((el) => el.getBoundingClientRect().height - el.firstElementChild!.getBoundingClientRect().height);
      expect(Math.round(extra)).toBe(900);
    } else {
      await expect(pin).toHaveCount(0);
      await expect(page.locator('.ca').first()).toHaveCSS('position', 'relative');
    }
  });

  test('scrolls to a section with Lenis when an in-page link is clicked', async ({ page }) => {
    test.skip(!isDesktop(page), 'the nav links are hidden below 980px');
    await page.goto('/');
    await page.locator('.top nav a[href="#diff"]').click();
    await expect(page).toHaveURL(/#diff$/);
    await expect.poll(() => page.locator('#diff').evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 5000 }).toBe(70);
  });

  test('owner app tabs follow the scroll on desktop', async ({ page }) => {
    test.skip(!isDesktop(page), 'the owner app is not pinned on small screens');
    await page.goto('/');
    const top = await page.locator('.app').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo(0, y + 750), top);
    await expect(page.locator('.tabs li').nth(2)).toHaveClass(/on/);
    await expect(page.locator('.pane').nth(2)).toBeVisible();
    await expect(page.locator('.cn')).toHaveText('3 / 3');
  });

  test('the thread dot follows the reading line, on the right in Hebrew', async ({ page }) => {
    test.skip(!isDesktop(page), 'the thread is hidden on small screens');
    for (const path of ['/', '/he/']) {
      await page.goto(path);
      await page.evaluate(() => window.scrollTo(0, document.querySelector('#diff')!.getBoundingClientRect().top + window.scrollY));
      const viewport = page.viewportSize()!;
      await expect
        .poll(() => page.locator('.thread .head').evaluate((el) => Math.round(el.getBoundingClientRect().top + 6)), { timeout: 5000 })
        .toBeGreaterThan(viewport.height * 0.55 - 8);
      const x = await page.locator('.thread .head').evaluate((el) => el.getBoundingClientRect().left);
      if (path === '/he/') expect(x).toBeGreaterThan(viewport.width / 2);
      else expect(x).toBeLessThan(viewport.width / 2);
      await expect(page.locator('.node.lit').first()).toBeAttached();
    }
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('turns off Lenis and scroll effects and shows everything still', async ({ page }) => {
    await page.goto('/es/');
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
    await expect(page.locator('html')).not.toHaveClass(/motion/);
    await expect(page.locator('.pin-spacer')).toHaveCount(0);
    await expect(page.locator('.hero-in')).toBeVisible();
    await expect(page.locator('.hero .art')).toHaveCSS('clip-path', 'none');
    await expect(page.locator('.w')).toHaveCount(0);
    await expect(page.locator('.tr .t s').first()).toHaveCSS('background-size', '100% 1.5px');
    if (isDesktop(page)) {
      const visible = await page.locator('[data-node]:visible').count();
      await expect(page.locator('.node.lit')).toHaveCount(visible);
    }
  });

  test('owner app tabs work from the keyboard', async ({ page }) => {
    await page.goto('/');
    const second = page.locator('.tabs button').nth(1);
    await second.focus();
    await page.keyboard.press('Enter');
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.pane').nth(1)).toBeVisible();
    await expect(page.locator('.pane').nth(0)).toBeHidden();
  });
});
