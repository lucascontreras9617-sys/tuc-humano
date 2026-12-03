// Checkout: formulario de envío, cotizador y envío a WhatsApp.
import { test, expect } from '@playwright/test';
import { REMERA, abrirPaso2, completarDatos, conCarrito, elegirDestino, precio } from './helpers';

/** U+FFFD: lo que quedaba en lugar de cada emoji con la redirección de wa.me. */
const CARACTER_DE_REEMPLAZO = String.fromCodePoint(0xfffd);
/** Intl.NumberFormat es-AR separa "$" del número con un espacio duro (U+00A0). */
const sinEspacioDuro = (texto: string) => texto.replaceAll(String.fromCodePoint(0xa0), ' ');

test.describe('checkout', () => {
  test.beforeEach(async ({ page }) => {
    await conCarrito(page, [REMERA]);
    await abrirPaso2(page);
  });

  test('hallazgo 1: escribir "San Miguel de Tucumán" letra por letra no corta el texto y acepta el CP 4000', async ({ page }) => {
    await elegirDestino(page, 'Tucumán', 'San Miguel de Tucumán', '4000');

    // Al salir del campo se normaliza al nombre de la lista (sin perder nada de lo escrito).
    await expect(page.locator('#localidad-input')).toHaveValue('San Miguel De Tucuman');
    await expect(page.locator('#cp-input')).toHaveValue('4000');
    await expect(page.locator('#cp-error')).toBeHidden();
    await expect(page.locator('input[name="shipping_method"]')).toHaveCount(3);
  });

  test('hallazgo 3 y decisión B: ninguna opción preseleccionada y "A elegir" en el resumen', async ({ page }) => {
    await expect(page.locator('#cart-shipping-cost')).toHaveText('A elegir');
    await elegirDestino(page, 'Tucumán', 'San Miguel De Tucuman', '4000');

    await expect(page.locator('input[name="shipping_method"]')).toHaveCount(3);
    await expect(page.locator('input[name="shipping_method"]:checked')).toHaveCount(0);
    await expect(page.locator('#cart-shipping-cost')).toHaveText('A elegir');
    await expect(page.locator('#cart-total-final')).toHaveText(precio('30.000'));
  });

  test('decisión B: Pagar Compra sin envío muestra el error junto a las opciones y enfoca la primera', async ({ page }) => {
    await completarDatos(page);
    await elegirDestino(page, 'Ciudad Autónoma de Buenos Aires', 'CABA - Palermo', '1425');
    await page.click('#checkout-btn');

    await expect(page.locator('#shipping-error')).toBeVisible();
    await expect(page.locator('input[name="shipping_method"]').first()).toBeFocused();

    // Al elegir una opción, el error desaparece.
    await page.locator('input[name="shipping_method"]').nth(1).check();
    await expect(page.locator('#shipping-error')).toBeHidden();
  });

  test('hallazgo 12: cambiar la cantidad y recalcular el envío conserva la opción elegida', async ({ page }) => {
    await elegirDestino(page, 'Ciudad Autónoma de Buenos Aires', 'CABA - Palermo', '1425');
    const sucursal = page.locator('input[name="shipping_method"][data-name^="Clásico a Sucursal"]');
    await sucursal.check();
    await expect(page.locator('#cart-total-final')).toHaveText(precio('37.025'));

    // Recorrido reportado: volver al carrito, sumar una remera, volver al envío y
    // reingresar el CP (recalcula). Antes quedaba "Clásico a Domicilio" y $70.240.
    await page.click('#back-to-step-1');
    await page.locator('.qty-btn[data-action="inc"]').click();
    await page.click('#go-to-step-2');
    await page.fill('#cp-input', '1425');

    await expect(sucursal).toBeChecked();
    await expect(page.locator('#cart-shipping-cost')).toHaveText(precio('7.025'));
    await expect(page.locator('#cart-total-final')).toHaveText(precio('67.025'));
  });

  test('hallazgo 8: Pagar Compra abre api.whatsapp.com/send con los emojis intactos', async ({ page }) => {
    await page.route('https://api.whatsapp.com/**', (route) => route.fulfill({ status: 200, body: 'ok' }));
    await completarDatos(page);
    await elegirDestino(page, 'Ciudad Autónoma de Buenos Aires', 'CABA - Palermo', '1425');
    await page.locator('input[name="shipping_method"]').first().check();

    const [request] = await Promise.all([
      page.waitForRequest((r) => r.url().startsWith('https://api.whatsapp.com/send')),
      page.click('#checkout-btn'),
    ]);
    const url = new URL(request.url());
    expect(url.searchParams.get('phone')).toBeTruthy();
    const texto = url.searchParams.get('text') ?? '';
    expect(texto).toContain('📝 DETALLE DEL PEDIDO');
    expect(texto).toContain('💰 TOTAL A PAGAR');
    expect(texto).not.toContain(CARACTER_DE_REEMPLAZO);
    // Los productos con talle lo siguen mostrando (hallazgo 13).
    expect(sinEspacioDuro(texto)).toContain('- 1x Remera Oversize de Resistencia | Tuc-Humano (Talle: M) - $ 30.000');
  });
});

test('hallazgo 13: el pedido de WhatsApp detalla pares y sueltos, sin talle en los aritos', async ({ page }) => {
  await page.route('https://api.whatsapp.com/**', (route) => route.fulfill({ status: 200, body: 'ok' }));
  await page.goto('/producto/aritos-alpaca-con-pasador-de-plata/');
  await page.getByRole('button', { name: 'Comprar par' }).click();
  await page.click('#cart-close-btn');
  await page.getByRole('button', { name: 'Comprar unidad' }).click();

  await page.click('#go-to-step-2');
  await completarDatos(page);
  await elegirDestino(page, 'Ciudad Autónoma de Buenos Aires', 'CABA - Palermo', '1425');
  await page.locator('input[name="shipping_method"]').first().check();

  const [request] = await Promise.all([
    page.waitForRequest((r) => r.url().startsWith('https://api.whatsapp.com/send')),
    page.click('#checkout-btn'),
  ]);
  const texto = sinEspacioDuro(new URL(request.url()).searchParams.get('text') ?? '');
  expect(texto).toContain('- Arito de Alpaca Pañuelo de la Memoria | Tuc-Humano — 1 par + 1 unidad (3 aritos) - $ 38.000');
  expect(texto).not.toContain('UNICO');
  expect(texto).not.toContain('Talle');
});
