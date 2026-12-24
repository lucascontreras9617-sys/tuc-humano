// src/lib/whatsapp.ts
// Links a WhatsApp con mensaje prearmado.
//
// Se usa https://api.whatsapp.com/send directo y no https://wa.me/: wa.me
// responde con una redirección 302 a api.whatsapp.com/send/ que reemplaza los
// emojis (caracteres de 4 bytes en UTF-8) por U+FFFD "�" (hallazgo 8). Con el
// link directo no hay redirección y el texto llega intacto a la app.

export function linkWhatsApp(numero: string, texto?: string): string {
  const text = texto ? `&text=${encodeURIComponent(texto)}` : '';
  return `https://api.whatsapp.com/send?phone=${encodeURIComponent(numero)}${text}`;
}

/** Link de consulta general (header y botón flotante). */
export const linkConsulta = () =>
  linkWhatsApp(
    import.meta.env.PUBLIC_WHATSAPP_NUMBER || '5493814422077',
    '¡Hola! Quiero consultar sobre las remeras TUC-HUMANO 👕',
  );
