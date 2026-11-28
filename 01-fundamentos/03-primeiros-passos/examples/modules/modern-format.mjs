// Módulo ES (extensão .mjs): usa export nomeado e default.
export const currency = (value, locale = 'pt-BR', code = 'BRL') =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: code }).format(value);

export default function formatList(items) {
  return new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' }).format(items);
}
