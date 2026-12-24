// Consejo de talle único, textos de tela y datos opcionales ocultos.
import { test, expect, type Locator } from '@playwright/test';

const CONSEJO = 'Calce oversize, más amplio que una remera común. ¿Dudás con el talle? Escribinos por WhatsApp.';
const FICHAS = ['/producto/remera-oversize-de-lucha/', '/producto/remera-argentina-humana/'];

async function mensajeDelLink(link: Locator) {
  const url = new URL((await link.getAttribute('href'))!);
  expect(url.origin + url.pathname).toBe('https://api.whatsapp.com/send');
  return url.searchParams.get('text');
}

test('la ficha muestra un solo consejo de talle, con el producto en el mensaje de WhatsApp', async ({ page }) => {
  await page.goto('/producto/remera-oversize-de-lucha/');
  const consejo = page.locator('.consejo-talle');
  await expect(consejo).toHaveCount(1);
  await expect(consejo).toBeVisible();
  await expect(consejo).toHaveText(CONSEJO, { useInnerText: true });
  expect(await mensajeDelLink(consejo.getByRole('link'))).toBe('¡Hola! Tengo una duda con el talle de: Remera Oversize de Resistencia');
});

test('en la tienda, el consejo aparece al elegir talle y su link abre WhatsApp', async ({ page, context }) => {
  // No hace falta salir a internet: alcanza con ver a dónde va el link.
  await context.route('https://api.whatsapp.com/**', (r) => r.fulfill({ body: 'ok' }));
  await page.goto('/tienda/');
  const tarjeta = page.locator('.product-card').filter({ hasText: 'Remera Oversize de Resistencia' });
  await expect(tarjeta.locator('.consejo-talle')).toBeHidden();
  await tarjeta.locator('.quick-add-size').selectOption('M');
  await expect(tarjeta.locator('.consejo-talle')).toBeVisible();
  const [chat] = await Promise.all([
    context.waitForEvent('page'),
    tarjeta.locator('.consejo-talle a').click(),
  ]);
  await expect(chat).toHaveURL(/api\.whatsapp\.com\/send.*Resistencia/);
});

test('los textos y las descripciones SEO no prometen calidad de tela sin datos', async ({ page }) => {
  for (const ruta of ['/', '/tienda/', ...FICHAS]) {
    await page.goto(ruta);
    const textos = await page.evaluate(() => [
      document.body.textContent,
      ...[...document.querySelectorAll('meta[content]')].map((m) => m.getAttribute('content')),
    ].join('\n'));
    expect(textos, ruta).not.toMatch(/premium|pesado|alta densidad|garantiza durabilidad/i);
  }
});
