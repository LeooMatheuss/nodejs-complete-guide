// API pública da biblioteca didática.
const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Formata um número como moeda brasileira. */
export function formatBRL(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError('value deve ser um número finito');
  // Intl usa espaço não separável (U+00A0) entre "R$" e o número; normalizamos para espaço comum.
  return formatter.format(value).replace(/ /g, ' ');
}

/** Converte "R$ 1.234,50" (ou "1.234,50") em número. */
export function parseBRL(text) {
  const normalized = String(text).replace(/[R$\s .]/g, '').replace(',', '.');
  const value = Number(normalized);
  if (normalized === '' || Number.isNaN(value)) throw new TypeError(`valor monetário inválido: "${text}"`);
  return value;
}
