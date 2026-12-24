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

test('ficha: el primer color viene elegido, el talle no, y Comprar pide el talle que falta', async ({ page }) => {
  await page.goto('/producto/remera-argentina-humana/');
  await expect(page.locator('.color-btn[data-color="Blanco"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.size-btn[aria-pressed="true"]')).toHaveCount(0);

  await page.locator('#add-to-cart-btn').click();
  await expect(page.locator('#size-error')).toBeVisible();
  await expect(page.locator('.size-btn[data-size="S"]')).toBeFocused();
  await expect(page.locator('#compra-aviso')).toHaveText('Para comprar, elegí talle.');
  expect(await page.evaluate(() => localStorage.getItem('tuc-cart'))).toMatch(/^(\[\])?$/);
});

test('ficha: al cambiar de color cambian la foto y el color del pedido', async ({ page }) => {
  await page.goto('/producto/remera-argentina-humana/');
  await expect(page.locator('#galeria .foto:visible').first()).toHaveAttribute('data-color', 'Blanco');
  await page.locator('.color-btn[data-color="Negro"]').click();
  await expect(page.locator('#galeria .foto[data-color="Blanco"]')).toBeHidden();
  await expect(page.locator('#galeria .foto[data-color="Negro"]').first()).toBeInViewport();
  await page.locator('.size-btn[data-size="M"]').click();
  await page.locator('#add-to-cart-btn').click();
  await expect(page.locator('.cart-item-row')).toContainText('Negro');
});

test('ficha: la galería empieza por la espalda y se recorre', async ({ page, isMobile }) => {
  await page.goto('/producto/remera-oversize-de-lucha/');
  await expect(page.locator('#galeria .foto img').first()).toHaveAttribute('src', /espalda/);
  if (isMobile) {
    await page.locator('#galeria-pista').evaluate((e) => e.scrollTo({ left: e.clientWidth, behavior: 'auto' }));
    await expect(page.locator('#galeria-posicion')).toContainText('2 / 4');
  } else {
    await page.locator('.miniatura').nth(1).click();
    await expect(page.locator('.miniatura').nth(1)).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('#galeria .foto').nth(1)).toBeInViewport({ ratio: 0.3 });
  }
});

test('ficha: la barra fija aparece solo en celular y sin el botón Comprar a la vista', async ({ page, isMobile }) => {
  await page.goto('/producto/remera-oversize-de-lucha/');
  const barra = page.locator('#barra-compra');
  if (!isMobile) return expect(barra).toBeHidden();
  await expect(barra).toBeVisible();
  await expect(barra).toContainText(/30\.000/);
  await page.locator('#add-to-cart-btn').scrollIntoViewIfNeeded();
  await expect(barra).toBeHidden();
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(barra).toBeVisible();
  await barra.getByRole('button', { name: 'Comprar' }).click();
  await expect(page.locator('.size-btn[data-size="S"]')).toBeFocused();
  await expect(page.locator('.size-btn[data-size="S"]')).toBeInViewport();
});
