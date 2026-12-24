-- Datos opcionales de las prendas: medidas, tela y modelo de la foto.
--
-- Todas las columnas nacen en NULL y el sitio no muestra nada mientras estén así.
-- Se cargan desde el panel cuando estén los datos (ver PENDIENTES.md).
-- No modifica ningún producto. Las mismas reglas valen en el build
-- (src/lib/catalogo.schema.ts).

alter table public.products
  add column tabla_talles jsonb,
  add column tela_gramaje integer,
  add column tela_composicion text,
  add column tecnica_estampado text,
  add column modelo_altura_cm integer,
  add column modelo_talle text,

  add constraint products_tabla_talles_es_lista
    check (tabla_talles is null or jsonb_typeof(tabla_talles) = 'array'),
  add constraint products_tela_gramaje_positivo
    check (tela_gramaje is null or tela_gramaje > 0),
  add constraint products_tela_composicion_no_vacia
    check (tela_composicion is null or btrim(tela_composicion) <> ''),
  add constraint products_tecnica_estampado_no_vacia
    check (tecnica_estampado is null or btrim(tecnica_estampado) <> ''),
  add constraint products_modelo_altura_cm_positiva
    check (modelo_altura_cm is null or modelo_altura_cm > 0),
  add constraint products_modelo_talle_no_vacio
    check (modelo_talle is null or btrim(modelo_talle) <> '');

comment on column public.products.tabla_talles is
  'Medidas de la prenda en cm: [{ "talle", "ancho_cm", "largo_cm", "manga_cm"? }]. NULL = tabla oculta.';
comment on column public.products.tela_gramaje is 'Gramaje de la tela en g/m². NULL = oculto.';
comment on column public.products.tela_composicion is 'Composición de la tela, como figura en la etiqueta. NULL = oculta.';
comment on column public.products.tecnica_estampado is 'Técnica de estampado. NULL = oculta.';
comment on column public.products.modelo_altura_cm is 'Altura en cm de la persona de la foto. NULL = oculta.';
comment on column public.products.modelo_talle is 'Talle que usa la persona de la foto. NULL = oculto.';
