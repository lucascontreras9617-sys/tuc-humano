# data/

Planillas fuente de los datos estáticos del sitio. Los archivos `.ts` que usa el
sitio se **generan** desde acá; no se editan a mano.

| Planilla | Genera | Comando | Contenido |
|---|---|---|---|
| `codigos-postales-argentina.xls` | `src/lib/localidadesArgentina.ts` | `npm run generate:localidades` | 23.071 filas `CP \| Provincia \| Localidad`. Se usa en el checkout para sugerir localidades y validar que el CP corresponda a la localidad elegida. |
| `tarifas-paqar.xlsx` | `src/lib/tarifasPaqar.ts` | `npm run generate:tarifas` | Tarifas de PAQ.AR (Correo Argentino) desde Tucumán por provincia: expreso y clásico, a sucursal y a domicilio. Cotizadas el 18/05/2026. |

`npm run generate:data` corre los dos generadores.

## Cómo actualizar

1. Editá la planilla. Mantené la estructura: mismas columnas, mismo orden y,
   en tarifas, la fila de encabezado `Provincia | Expreso | Clásico | Expreso | Clásico`
   y la fila final `Fuente: …` con la fecha de la cotización.
2. Corré el generador correspondiente.
3. Revisá el diff del `.ts` generado y commiteá la planilla y el `.ts` juntos.

Los generadores validan la estructura (encabezados, 24 provincias, precios
enteros positivos) y fallan con un error claro si algo no coincide.

## Notas

- `codigos-postales-argentina.xls` es, en realidad, un archivo `.xlsx` con la
  extensión cambiada. Se conserva el nombre original; el generador lo lee por
  contenido, no por extensión.
- Los nombres de provincia de las planillas ("Tucuman", "Capital Federal") se
  normalizan a los nombres oficiales que usa el formulario
  (`scripts/lib/spreadsheet.mjs`).
- Verificación de la reconstrucción: al crear los generadores, la salida fue
  idéntica byte a byte a los archivos que ya estaban commiteados (salvo el
  comentario de encabezado, que ahora indica cómo regenerarlos).
