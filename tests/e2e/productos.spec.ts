// Fichas y tarjetas de producto.
import { test, expect } from '@playwright/test';
import { precio } from './helpers';

/** Nombre del catálogo: el que se guarda en el carrito y va en el pedido. */
const NOMBRE_ARITOS = 'Arito de Alpaca Pañuelo de la Memoria | Tuc-Humano';
/** Nombre que se muestra (src/lib/presentacion.ts). */
const NOMBRE_VISIBLE = 'Aritos Pañuelo de la Memoria';

test('hallazgo 7: en la ficha de los aritos se compra el par y la unidad, con precios del modelo', async ({ page }) => {
  await page.goto('/producto/aritos-alpaca-con-pasador-de-plata/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(NOMBRE_VISIBLE);

  await page.getByRole('button', { name: 'Comprar par' }).click();
  await expect(page.locator('#cart-subtotal-1')).toHaveText(precio('23.000'));

  await page.click('#cart-close-btn');
  await page.getByRole('button', { name: 'Comprar unidad' }).click();
  // 1 par + 1 unidad = $23.000 + $15.000
  await expect(page.locator('#cart-subtotal-1')).toHaveText(precio('38.000'));
  await expect(page.locator('.cart-item-row')).toContainText('1 par');
});

test('hallazgos 4 y 7: la tarjeta de los aritos en /tienda usa el mismo nombre y agrega par y unidad', async ({ page }) => {
  await page.goto('/tienda/');
  const tarjeta = page.locator('.product-card[data-product-id="prod-5"]');
  await expect(tarjeta).toHaveCount(1);
  await expect(tarjeta.getByRole('heading', { level: 3 })).toHaveText(NOMBRE_VISIBLE);

  await tarjeta.getByRole('button', { name: `Agregar par de ${NOMBRE_VISIBLE}` }).click();
  await expect(page.locator('#cart-subtotal-1')).toHaveText(precio('23.000'));
});

test('hallazgo 2: en la ficha, Comprar va después del talle y la cantidad', async ({ page }) => {
  await page.goto('/producto/remera-oversize-de-lucha/');
  const despues = await page.evaluate(() => {
    const talle = document.querySelector('.size-btn')!;
    const cantidad = document.getElementById('qty-display')!;
    const comprar = document.getElementById('add-to-cart-btn')!;
    const sigue = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    return sigue(talle, cantidad) && sigue(cantidad, comprar);
  });
  expect(despues).toBe(true);
});

test('hallazgo 9: los botones de talle se nombran por el talle y describen el stock', async ({ page }) => {
  await page.goto('/producto/remera-oversize-de-lucha/');
  const talleM = page.getByRole('button', { name: 'Talle M', exact: true });
  await expect(talleM).toBeVisible();
  await expect(talleM).toHaveAccessibleDescription(/Stock: \d+/);
  await expect(talleM).toHaveAttribute('aria-pressed', 'false');
  await talleM.click();
  await expect(talleM).toHaveAttribute('aria-pressed', 'true');
});

test('carritos guardados antes de la 0.7: 2 aritos sin pack se migran y dan $23.000', async ({ page }) => {
  // Carrito "viejo": sin versión y sin pack en el ítem (como lo guardaba el código anterior).
  await page.addInitScript((nombre) => {
    if (localStorage.getItem('tuc-cart-version')) return; // solo en la primera carga
    localStorage.setItem('tuc-cart', JSON.stringify([
      { productId: 'prod-5', name: nombre, size: 'UNICO', price: 15000, quantity: 2, image: '/images/aritosplaza.webp' },
    ]));
  }, NOMBRE_ARITOS);

  await page.goto('/tienda/');
  await page.click('#cart-toggle-btn');
  await expect(page.locator('#cart-subtotal-1')).toHaveText(precio('23.000'));

  const guardado = await page.evaluate(() => ({
    version: localStorage.getItem('tuc-cart-version'),
    item: JSON.parse(localStorage.getItem('tuc-cart') || '[]')[0],
  }));
  expect(guardado.version).toBe('2');
  expect(guardado.item.pack).toMatchObject({ unidades: 2, precio: 23000 });
});
