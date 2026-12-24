# Datos pendientes

Datos que todavía no existen y dónde cargarlos. Mientras falten, el sitio no los
muestra. No reemplazarlos por estimaciones.

**Dónde se cargan los datos de productos:** Supabase → Table Editor → `products` →
fila de la remera. No van en un archivo del repo. Después hay que publicar (ver
`docs/operacion.md`).

Las dos remeras: `prod-1` (Remera Oversize de Resistencia) y `prod-6` (Remera
Oversize Argentina Humana).

## Talles

| Falta | Filas | Campo |
|---|---|---|
| Ancho y largo de cada talle, en cm (manga opcional) | `prod-1`, `prod-6` | `tabla_talles` |

Formato (reemplazar cada `0` por la medida real; con `0` el build falla):

```json
[
  { "talle": "S",  "ancho_cm": 0, "largo_cm": 0, "manga_cm": 0 },
  { "talle": "M",  "ancho_cm": 0, "largo_cm": 0, "manga_cm": 0 },
  { "talle": "L",  "ancho_cm": 0, "largo_cm": 0, "manga_cm": 0 },
  { "talle": "XL", "ancho_cm": 0, "largo_cm": 0, "manga_cm": 0 }
]
```

Si no hay medida de manga, sacar `manga_cm`. Se muestra con
`src/components/TablaTalles.astro`.

## Tela

| Falta | Filas | Campo | Formato |
|---|---|---|---|
| Gramaje | `prod-1`, `prod-6` | `tela_gramaje` | Número entero, en g/m² |
| Composición | `prod-1`, `prod-6` | `tela_composicion` | Texto, como en la etiqueta |
| Técnica de estampado | `prod-1`, `prod-6` | `tecnica_estampado` | Texto |

Se muestran con `src/components/DatosPrenda.astro`, cada uno por separado.

## Modelos

| Falta | Filas | Campo | Formato |
|---|---|---|---|
| Altura de la persona de la foto | `prod-1`, `prod-6` | `modelo_altura_cm` | Número entero, en cm |
| Talle que usa en la foto | `prod-1`, `prod-6` | `modelo_talle` | Texto: `S`, `M`, `L` o `XL` |

## Fotos y marca

Las fotos van en `src/assets/images/` y su ruta en Supabase (`/images/archivo.jpg`).

| Falta | Dónde va | Mientras tanto |
|---|---|---|
| Foto vertical solo de la espalda, remera Argentina Humana blanca | `prod-6`, `color_variants` (Blanco) | Se usa la foto que muestra frente y espalda juntos, sin cambio en hover |
| Foto vertical solo de la espalda, remera Argentina Humana negra | `prod-6`, `color_variants` (Negro) | La foto actual es apaisada y también muestra las dos |
| Logo en versión solo texto (SVG) | `src/components/Header.astro` | «TUC-HUMANO» escrito con la tipografía de títulos |

## Botón de arrepentimiento

No está hecho: falta decidir.

| Falta | Dónde va |
|---|---|
| Servicio de email | A definir. Hoy el sitio no tiene backend ni email |
| Email que recibe las solicitudes | A definir junto con el servicio (variable de entorno) |

El pie ya tiene preparados los links a Botón de arrepentimiento, Cambios y
devoluciones, Términos y Privacidad. No se publican hasta que exista la página:
completar `href` en la lista `legales` de `src/components/Footer.astro`.

## Textos legales

Borradores en `borradores-legales/`, sin publicar. Cada dato está marcado con
`[COMPLETAR]`; lo que tiene que confirmar un abogado o abogada, con `[REVISAR]`.

| Falta | Archivo | Sección |
|---|---|---|
| Excepciones, estado del producto, forma de devolución y plazo del reintegro | `cambios-y-devoluciones.md` | Arrepentimiento de compra |
| Plazo, condiciones, costo de envío y falta de stock | `cambios-y-devoluciones.md` | Cambio de talle o color |
| Qué se ofrece ante una falla | `cambios-y-devoluciones.md` | Producto fallado o equivocado |
| Email y lugar de devolución | `cambios-y-devoluciones.md` | Contacto |
| Responsable, domicilio y email | `terminos-y-condiciones.md` | Quiénes somos |
| Cuándo se confirma la compra y si se reserva stock | `terminos-y-condiciones.md` | Cómo se compra |
| Impuestos, vigencia del precio y comprobante | `terminos-y-condiciones.md` | Precios |
| Plazo de despacho, plazo de entrega y problemas de envío | `terminos-y-condiciones.md` | Envíos |
| Tolerancia de color y medidas | `terminos-y-condiciones.md` | Productos |
| Autoría y uso de los diseños | `terminos-y-condiciones.md` | Propiedad de los diseños |
| Responsable y email | `politica-de-privacidad.md` | Responsable de los datos |
| Datos del formulario de arrepentimiento | `politica-de-privacidad.md` | Dónde quedan |
| Con quién más se comparten | `politica-de-privacidad.md` | Con quién los compartimos |
| Tiempo de conservación | `politica-de-privacidad.md` | Cuánto tiempo los guardamos |
| Email para ejercer derechos | `politica-de-privacidad.md` | Tus derechos |
| Fecha de última edición | los tres | Encabezado |

## Textos del sitio por confirmar

Hoy están publicados y no hay un dato que los respalde.

| Texto | Archivo |
|---|---|
| «Calidad garantizada» (libros, pines y aritos) | `src/components/ProductDetail.astro`, lista «Detalles» |
| Instrucciones de lavado y planchado | `src/pages/producto/[slug].astro`, «Cuidado del producto» |
| «Tiempo estimado: 2 a 5 días hábiles» | `src/pages/producto/[slug].astro`, «Envíos» |
