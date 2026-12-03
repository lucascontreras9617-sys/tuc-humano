// Test end-to-end del checkout (carrito → datos de envío → WhatsApp).
//
// TODO(Fase 4): instalar @playwright/test, agregar playwright.config.ts con
// webServer (astro preview) y sumarlo al CI. Hasta entonces este archivo no
// se ejecuta; conserva el flujo que cubría el viejo test-checkout.js.
import { test, expect } from '@playwright/test';

test('el formulario de envío queda válido con datos correctos', async ({ page }) => {
  await page.goto('/producto/aritos-alpaca-con-pasador-de-plata');

  await page.click('#add-to-cart-btn');
  await page.click('#go-to-step-2');

  await page.fill('input[name="name"]', 'Persona de Prueba');
  await page.fill('input[name="email"]', 'prueba@example.com');
  await page.fill('input[name="phone"]', '3810000000');

  await page.selectOption('#provincia-select', 'Tucumán');
  await page.fill('#localidad-input', 'San Miguel de Tucumán');
  await page.dispatchEvent('#localidad-input', 'input');

  await page.fill('#cp-input', '4000');
  await page.dispatchEvent('#cp-input', 'input');
  await expect(page.locator('input[name="shipping_method"]').first()).toBeVisible();

  await page.fill('input[name="calle"]', 'Calle de Prueba');
  await page.fill('input[name="numero"]', '123');

  const formValid = await page.evaluate(
    () => (document.getElementById('checkout-form') as HTMLFormElement).checkValidity(),
  );
  expect(formValid).toBe(true);
  await expect(page.locator('input[name="shipping_method"]:checked')).toHaveCount(1);
  await expect(page.locator('#checkout-btn')).toBeEnabled();
});
