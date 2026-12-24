// Teclado y foco del carrito, imágenes para compartir.
import { test, expect } from '@playwright/test';
import { REMERA, conCarrito } from './helpers';

test('carrito: Tab no sale del panel, Escape lo cierra y el foco vuelve al botón', async ({ page }) => {
  await conCarrito(page, [REMERA]);
  await page.goto('/tienda/');
  await expect(page.locator('#cart-drawer')).toHaveAttribute('inert', '');
  await page.locator('#cart-toggle-btn').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#cart-close-btn')).toBeFocused();

  const adentro = () => page.evaluate(() => document.getElementById('cart-drawer')!.contains(document.activeElement));
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#go-to-step-2')).toBeFocused();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    expect(await adentro()).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('#cart-toggle-btn')).toBeFocused();
  await expect(page.locator('#cart-drawer')).toHaveAttribute('inert', '');
});

test('carrito: al cambiar la cantidad con el teclado no se pierde el foco', async ({ page }) => {
  await conCarrito(page, [REMERA]);
  await page.goto('/tienda/');
  await page.click('#cart-toggle-btn');
  const sumar = page.locator('.qty-btn[data-action="inc"]');
  await sumar.focus();
  await page.keyboard.press('Enter');
  await expect(sumar).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#cart-subtotal-1')).toHaveText(/90\.000$/);
  await page.locator('.remove-btn').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#cart-empty')).toBeVisible();
  await expect(page.locator('#cart-close-btn')).toBeFocused();
});

test('la imagen para compartir de cada producto existe y es liviana', async ({ page, request }) => {
  await page.goto('/tienda/');
  const fichas = await page.locator('.product-card > a').evaluateAll((l) => l.map((a) => a.getAttribute('href')!));
  expect(fichas).toHaveLength(6);
  for (const ficha of fichas) {
    const html = await (await request.get(`${ficha}/`)).text();
    const url = new URL(html.match(/property="og:image" content="([^"]+)"/)![1]);
    const imagen = await request.get(url.pathname);
    expect(imagen.status(), ficha).toBe(200);
    expect(imagen.headers()['content-type']).toContain('image/jpeg');
    expect((await imagen.body()).length, ficha).toBeLessThan(600_000);
  }
});
