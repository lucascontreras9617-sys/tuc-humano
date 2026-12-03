import { atom, computed } from 'nanostores';
import { persistentAtom } from '@nanostores/persistent';
import { totalLinea, type Pack } from './pricing';

export interface CartItem {
  productId: string;
  name: string;
  size: 'S' | 'M' | 'L' | 'XL' | 'UNICO';
  color?: string;
  price: number;
  quantity: number;
  image: string;
  /** Precio por paquete del producto al momento de agregarlo (ver pricing.ts). */
  pack?: Pack | null;
}

// Persistent cart stored in localStorage
export const cartItems = persistentAtom<CartItem[]>('tuc-cart', [], {
  encode: JSON.stringify,
  decode: JSON.parse,
});

/**
 * Versión del formato del carrito guardado en localStorage.
 *  1 (o sin versión): antes de la Fase 0.7, los ítems no guardaban el pack.
 *  2: cada ítem guarda su pack (o null) al agregarse.
 */
export const CART_VERSION = 2;
export const cartVersion = persistentAtom<string>('tuc-cart-version', '1');

/**
 * Migra un carrito guardado con una versión anterior: completa el pack de los
 * ítems que no lo tienen con el catálogo generado en el build (`packsDelCatalogo`,
 * productId → pack). No hay precios escritos a mano: si el producto no tiene pack
 * en el catálogo, queda en null (precio por unidad).
 */
export function migrarCarrito(packsDelCatalogo: Record<string, Pack>) {
  const version = Number(cartVersion.get()) || 1;
  const items = cartItems.get();
  const sinPack = items.some((i) => i.pack === undefined);
  if (version >= CART_VERSION && !sinPack) return;

  if (sinPack) {
    cartItems.set(items.map((i) => (i.pack === undefined ? { ...i, pack: packsDelCatalogo[i.productId] ?? null } : i)));
  }
  cartVersion.set(String(CART_VERSION));
}

// Computed: total item count
export const cartCount = computed(cartItems, (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
);

// Computed: subtotal
export const cartSubtotal = computed(cartItems, (items) =>
  items.reduce((sum, item) => sum + totalLinea(item), 0)
);

// Cart is open/closed (drawer)
export const cartOpen = atom(false);

export function openCart() {
  cartOpen.set(true);
}

export function closeCart() {
  cartOpen.set(false);
}

export function addToCart(item: Omit<CartItem, 'quantity'>) {
  const current = cartItems.get();
  const existing = current.findIndex(
    (i) => i.productId === item.productId && i.size === item.size && i.color === item.color
  );

  if (existing >= 0) {
    const updated = [...current];
    updated[existing] = {
      ...updated[existing],
      quantity: updated[existing].quantity + 1,
    };
    cartItems.set(updated);
  } else {
    cartItems.set([...current, { ...item, quantity: 1 }]);
  }
}

export function removeFromCart(productId: string, size: string, color?: string) {
  cartItems.set(
    cartItems.get().filter(
      (i) => !(i.productId === productId && i.size === size && i.color === color)
    )
  );
}

export function updateQuantity(productId: string, size: string, quantity: number, color?: string) {
  if (quantity <= 0) {
    removeFromCart(productId, size, color);
    return;
  }
  cartItems.set(
    cartItems.get().map((i) =>
      i.productId === productId && i.size === size && i.color === color ? { ...i, quantity } : i
    )
  );
}

export function clearCart() {
  cartItems.set([]);
}
