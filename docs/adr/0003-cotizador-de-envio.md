# ADR 0003 — Cotizador de envío en el navegador y sitio 100 % estático

- **Estado:** Aceptado (2026-12-03, PR #3 de la Fase 0.6; preview verificado por el autor)
- **Fecha:** 2026-12-03
- **Decisores:** autor del proyecto (en nombre del grupo Tuc-Humano)

> Los ADR 0001 (Supabase como fuente de verdad) y 0002 (incidente de claves) se
> escriben en la Fase 5; los números quedan reservados.

## Contexto

El sitio se genera de forma estática con Astro, salvo una única ruta de servidor:
`POST /api/shipping-calculator`, que el carrito llama para mostrar las opciones de
envío. Esa función:

- **Solo hace una cuenta sobre una tabla fija.** Toma la provincia (o la deduce del
  código postal) y devuelve dos tarifas de PAQ.AR (clásico a domicilio y a
  sucursal) de `src/lib/tarifasPaqar.ts`, una tabla de 24 provincias generada desde
  `data/tarifas-paqar.xlsx`. No usa la cantidad ni el tipo de producto: el precio
  del envío depende solo de la provincia.
- **No usa secretos, base de datos ni estado.**
- **Ya es pública en la práctica:** cualquiera puede pedirle las 24 tarifas.

Mantener esa función tiene costos concretos:

1. **Adapter de Vercel desactualizado.** `@astrojs/vercel` 11 no conoce Node 26 y
   declara otro runtime; lo corrige un parche temporal
   (`scripts/fix-vercel-runtime.mjs`). La única versión que conoce Node 26 (12.0.0)
   se publicó el 01/12/2026.
2. **Dependencia vulnerable.** La única vulnerabilidad que queda en `npm audit`
   (`tar` 7.x, alta) llega por el adapter (`@vercel/nft` → `@mapbox/node-pre-gyp`),
   y el adapter 12 tiene el mismo árbol.
3. **Cold starts y un punto de falla más** para una cuenta que el navegador puede
   hacer al instante.
4. **Robustez:** la ruta responde 500 ante un body con formato inesperado
   (hallazgo 6 de la revisión manual).

El cobro no es online: el pedido se arma en el navegador y se envía por WhatsApp; el
grupo confirma el total y el pago se hace por transferencia.

## Opciones consideradas

### A. Mantener la función y actualizar a `@astrojs/vercel` 12

- ✅ El cálculo queda en el servidor.
- ❌ Adopta una versión mayor recién publicada para seguir teniendo un servidor que
  no protege nada (ver "Consecuencias").
- ❌ No resuelve `tar` (mismo árbol de dependencias).
- ❌ Hay que validar la entrada con Zod y mantener el endpoint.

### B. Calcular el envío en el navegador y publicar un sitio 100 % estático

- ✅ Se eliminan la función, el adapter, el parche de runtime y la dependencia de `tar`.
- ✅ Respuesta instantánea, sin cold starts ni errores de red en el carrito.
- ✅ Menos superficie: el hosting sirve archivos estáticos.
- ⚠️ La tabla de tarifas viaja en el bundle de JavaScript (pocos cientos de bytes).
  Ya era pública a través de la API.

## Decisión

**Opción B.** El cotizador pasa a ser una función pura (`cotizarEnvio`) que el
carrito ejecuta en el navegador; se elimina `/api/shipping-calculator` y el sitio
se publica como estático, sin adapter.

## Consecuencias

- **El monto de envío que muestra el sitio es informativo.** Alguien podría
  modificarlo desde las DevTools, pero eso solo cambia el texto del mensaje que se
  envía por WhatsApp: el grupo revisa y confirma el total antes de pedir la
  transferencia, así que no hay pérdida posible. Con la opción A pasaba lo mismo:
  el navegador ya podía editar el mensaje.
- **Regla para el futuro:** si en algún momento se guardan pedidos del lado del
  servidor, o se cobra online (por ejemplo, con Mercado Pago), **el servidor tiene
  que recalcular el envío —y los precios— con sus propias tablas y no confiar nunca
  en los montos que envía el navegador.** En ese caso, el cálculo vuelve a una
  función de servidor (o se comparte el mismo módulo entre servidor y navegador) y
  se valida la entrada con Zod.
- Se eliminan `@astrojs/vercel`, `scripts/fix-vercel-runtime.mjs`, el `overrides` de
  `path-to-regexp` y, con ellos, la dependencia de `tar`.
- Vercel sirve el output estático (`dist/`) con el preset de Astro; los headers de
  `vercel.json` siguen aplicando. Con el sitio estático no hay headers de seguridad
  por defecto: se agregan en la Fase 4.
- El hallazgo 6 (500 ante un body inválido) desaparece junto con la ruta.
- Se documenta, sin cambiarlo, que el envío no depende de la cantidad ni del tipo
  de producto. Si el grupo quiere tarifas por peso o por bulto, es una decisión
  aparte.
