import type { Page } from '@playwright/test';

export const REMERA = {
  productId: 'prod-1',
  name: 'Remera Oversize de Resistencia | Tuc-Humano',
  size: 'M',
  price: 30000,
  quantity: 1,
  image: '/images/remera-tuc-humano-frente.jpeg',
};

/** Carga el carrito en localStorage antes de abrir la página. */
export async function conCarrito(page: Page, items: object[]) {
  await page.addInitScript((c) => localStorage.setItem('tuc-cart', JSON.stringify(c)), items);
}

/** Abre el carrito en /tienda y pasa al formulario de envío (paso 2). */
export async function abrirPaso2(page: Page) {
  await page.goto('/tienda/');
  await page.click('#cart-toggle-btn');
  await page.click('#go-to-step-2');
}

/** Completa los datos personales y la dirección (sin provincia, localidad ni CP). */
export async function completarDatos(page: Page) {
  await page.fill('input[name="name"]', 'Persona de Prueba');
  await page.fill('input[name="email"]', 'prueba@example.com');
  await page.fill('input[name="phone"]', '3810000000');
  await page.fill('input[name="calle"]', 'Calle de Prueba');
  await page.fill('input[name="numero"]', '123');
}

/** Elige provincia, escribe la localidad (como una persona, tecla por tecla) y el CP. */
export async function elegirDestino(page: Page, provincia: string, localidad: string, cp: string) {
  await page.selectOption('#provincia-select', provincia);
  await page.locator('#localidad-input').pressSequentially(localidad);
  await page.locator('#localidad-input').press('Tab');
  await page.fill('#cp-input', cp);
}

/** Precio en formato es-AR sin depender del espacio duro entre "$" y el número. */
export const precio = (n: string) => new RegExp(`\\$\\s?${n.replace('.', '\\.')}$`);
