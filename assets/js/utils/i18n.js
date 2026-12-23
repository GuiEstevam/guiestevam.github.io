/**
 * Idioma da página. A home em inglês (/en/) usa os mesmos dados e módulos;
 * só o <html lang> muda. Os textos em inglês vêm do objeto `en` de cada item
 * do catálogo (assets/js/data); campo ausente cai no pt-BR.
 */

export const emIngles = () => document.documentElement.lang.toLowerCase().startsWith('en');

/** Texto de um campo do item no idioma da página. */
export function textoDoItem(item, campo) {
  if (!item) return undefined;
  return emIngles() ? (item.en?.[campo] ?? item[campo]) : item[campo];
}

/** Objeto aninhado (ex.: link, publication) com os campos traduzidos por cima do pt-BR. */
export function objetoDoItem(item, campo) {
  const base = item?.[campo];
  if (!base) return base;
  return emIngles() && item.en?.[campo] ? { ...base, ...item.en[campo] } : base;
}

/** Rótulo fixo da interface: pt-BR ou inglês. */
export const t = (pt, en) => (emIngles() ? en : pt);
