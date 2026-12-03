// Header y drawer del carrito.
import { test, expect } from '@playwright/test';

test('hallazgo 10: en /#valores solo NOSOTROS queda activo', async ({ page }) => {
  await page.goto('/#valores');
  for (const estilo of ['desktop', 'mobile']) {
    await expect(page.locator(`[data-nav="valores"][data-nav-style="${estilo}"]`)).toHaveAttribute('aria-current', 'location');
    await expect(page.locator(`[data-nav="inicio"][data-nav-style="${estilo}"]`)).not.toHaveAttribute('aria-current');
  }
  // Al volver al inicio por ancla, se actualiza sin recargar.
  await page.evaluate(() => { window.location.hash = ''; });
  await expect(page.locator('[data-nav="inicio"][data-nav-style="desktop"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('[data-nav="valores"][data-nav-style="desktop"]')).not.toHaveAttribute('aria-current');
});

test('hallazgo 11: el carrito cerrado queda entero fuera de la pantalla, sombra incluida', async ({ page }) => {
  await page.goto('/');
  const { izquierda, ancho } = await page.evaluate(() => ({
    izquierda: document.getElementById('cart-drawer')!.getBoundingClientRect().left,
    ancho: window.innerWidth,
  }));
  // La sombra sólida mide 8 px hacia la izquierda del drawer.
  expect(izquierda - 8).toBeGreaterThanOrEqual(ancho);
});
