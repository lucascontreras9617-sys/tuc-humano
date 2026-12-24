// WhatsApp sin tapar contenido, mensajes de envío y pago, links legales.
import { test, expect } from '@playwright/test';

test('WhatsApp: en el header en pantallas chicas y flotante solo en las anchas', async ({ page }) => {
  await page.goto('/tienda/');
  for (const ancho of [360, 768, 1280]) {
    await page.setViewportSize({ width: ancho, height: 800 });
    await expect(page.locator('#whatsapp-header')).toBeVisible();
    await expect(page.locator('#whatsapp-btn')).toBeHidden();
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('#whatsapp-header')).toBeHidden();
  const flotante = page.locator('#whatsapp-btn');
  await expect(flotante).toBeVisible();
  // Entra en el margen: a la derecha de todas las tarjetas.
  const izquierda = (await flotante.boundingBox())!.x;
  const bordes = await page.locator('.product-card').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().right));
  expect(Math.max(...bordes)).toBeLessThan(izquierda);
  await page.click('#cart-toggle-btn');
  await expect(flotante).toBeHidden();
});

test('la ficha y el carrito dicen lo mismo sobre el envío, y no se nombra Mercado Pago', async ({ page }) => {
  const ENVIO = 'El envío se calcula en el carrito, al completar tu dirección.';
  await page.goto('/producto/pin-argentina-humana-ah/');
  await expect(page.locator('main')).toContainText(ENVIO);
  await expect(page.locator('main')).toContainText('Pagás por transferencia. Coordinamos por WhatsApp.');
  await expect(page.locator('#cart-footer-1')).toContainText(ENVIO);
  expect(await page.locator('body').textContent()).not.toMatch(/mercado ?pago/i);
});

test('el pie no publica links legales sin página, y conserva Defensa del Consumidor', async ({ page, request }) => {
  await page.goto('/');
  const footer = page.locator('footer');
  await expect(footer.getByRole('link', { name: /Defensa de las y los consumidores/ })).toBeVisible();
  const internos = await footer.locator('a[href^="/"]').evaluateAll((l) => l.map((a) => a.getAttribute('href')!));
  for (const href of internos) expect((await request.get(href)).status(), href).toBe(200);
});
