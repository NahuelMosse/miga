import { test, expect } from '@playwright/test';

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

const messageOf = async (link) => new URL(await link.getAttribute('href')).searchParams.get('text');

async function scrollThrough(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('la portada dice qué es Miga, dónde queda, cuándo abre y lleva al encargue', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Panadería de masa madre en Palermo/);
  await expect(page.getByRole('heading', { level: 1, name: 'La miga no se saca.' })).toBeVisible();
  const hero = page.locator('.hero');
  await expect(hero).toContainText('Martes a domingo, de 8 a 20.');
  await hero.getByRole('link', { name: 'Encargar para el finde' }).click();
  await expect(page.getByRole('heading', { name: /Armá la bolsa/ })).toBeInViewport();
});

test('el encargue abre WhatsApp con los panes, el día y la hora elegidos', async ({ page }) => {
  await page.goto('/');
  const centeno = page.locator('[data-bread="centeno"]');
  await centeno.getByRole('button', { name: /^Sumar/ }).click();
  await centeno.getByRole('button', { name: /^Sumar/ }).click();
  await expect(centeno.locator('output')).toHaveText('2');
  await page.locator('label').filter({ hasText: '17 a 20' }).click();
  const send = page.getByRole('link', { name: 'Mandar por WhatsApp' });
  await expect(send).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
  const text = await messageOf(send);
  expect(text).toMatch(/Para el (sábado|domingo) \d{1,2}:/);
  expect(text).toMatch(/2 \S+.*centeno/);
  expect(text).toContain('Paso entre las 17 y las 20.');
});

test('sin panes en la bolsa, el mensaje no inventa un pedido', async ({ page }) => {
  await page.goto('/');
  for (const li of await page.locator('[data-bread]').all()) {
    while (Number(await li.locator('output').textContent()) > 0) await li.getByRole('button', { name: /^Sacar/ }).click();
  }
  expect(await messageOf(page.getByRole('link', { name: 'Mandar por WhatsApp' }))).toBe('Hola, Miga. Todavía no elegí el pan.');
});

test('cada salsa muestra el pan que la acompaña y lo suma a la bolsa', async ({ page }) => {
  await page.goto('/');
  await page.locator('label').filter({ hasText: 'Remolacha' }).click();
  const field = page.locator('.field.beet');
  await expect(field.getByRole('heading', { name: 'Pan de centeno' })).toBeVisible();
  await field.getByRole('button', { name: 'A la bolsa' }).click();
  await expect(page.locator('[data-bread="centeno"] output')).toHaveText('1');
});

test('los horarios muestran los seis días que abre', async ({ page }) => {
  await page.goto('/');
  const week = page.locator('#horarios');
  await expect(week.getByRole('listitem')).toHaveText(['Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']);
  await expect(week).toContainText('Los lunes quedan las migas.');
});

for (const path of ['/miga/', '/miga/marca/']) {
  for (const viewport of [PHONE, DESKTOP]) {
    test(`${path} carga entera a ${viewport.width} px, sin errores ni desborde`, async ({ page }) => {
      const problems = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
      await page.setViewportSize(viewport);
      await page.goto(path);
      await scrollThrough(page);
      await page.waitForLoadState('networkidle');
      const broken = await page.locator('img').evaluateAll((all) => all.filter((i) => i.checkVisibility() && !i.naturalWidth).map((i) => i.currentSrc || i.src));
      expect(broken).toEqual([]);
      expect(problems).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }
}

test('en el celular, lo que se toca mide 44 px o más', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  const small = await page.locator('main a, main button, main label, .dock').evaluateAll((all) => all
    .filter((e) => e.checkVisibility() && !e.matches('.skip'))
    .map((e) => ({ name: e.textContent.trim() || e.getAttribute('aria-label'), box: e.getBoundingClientRect() }))
    .filter(({ box }) => box.width && (box.height < 43.5 || box.width < 43.5))
    .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`));
  expect(small).toEqual([]);
});

test('la imagen para compartir es una dirección absoluta', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://nahuelmosse.github.io/miga/assets/img/og.jpg');
});
