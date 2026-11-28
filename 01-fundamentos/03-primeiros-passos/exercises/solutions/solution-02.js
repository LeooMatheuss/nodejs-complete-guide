/**
 * Solução 02 — Configuração tipada por esquema
 *
 * Decisões:
 *   - Conversores por tipo em um mapa: fácil de estender (ex.: 'url', 'list').
 *   - Conversor devolve { ok, value } em vez de lançar → simplifica agregar erros.
 */
import assert from 'node:assert/strict';

const converters = {
  string: (raw) => ({ ok: true, value: raw }),
  number: (raw) => {
    const value = Number(raw);
    return Number.isFinite(value) && raw.trim() !== '' ? { ok: true, value } : { ok: false };
  },
  boolean: (raw) => {
    const v = raw.toLowerCase();
    if (v === 'true' || v === '1') return { ok: true, value: true };
    if (v === 'false' || v === '0') return { ok: true, value: false };
    return { ok: false };
  },
};

export function loadEnv(schema, env) {
  const result = {};
  const errors = [];

  for (const [name, rule] of Object.entries(schema)) {
    const convert = converters[rule.type];
    if (!convert) throw new TypeError(`Tipo desconhecido no esquema: ${rule.type}`);
    const raw = env[name];

    if (raw === undefined) {
      if ('default' in rule) result[name] = rule.default;
      else if (rule.required) errors.push(`${name}: obrigatória e não definida`);
      continue;
    }
    const { ok, value } = convert(raw);
    if (ok) result[name] = value;
    else errors.push(`${name}: esperado ${rule.type}, recebido "${raw}"`);
  }

  if (errors.length) {
    const error = new Error(`Configuração inválida (${errors.length} erro(s))`);
    error.errors = errors;
    throw error;
  }
  return Object.freeze(result);
}

const schema = {
  PORT: { type: 'number', default: 3000 },
  DEBUG: { type: 'boolean', default: false },
  DB_URL: { type: 'string', required: true },
  RETRIES: { type: 'number', default: 3 },
};
const cfg = loadEnv(schema, { DB_URL: 'postgres://localhost/app', DEBUG: 'TRUE', RETRIES: '5' });
assert.deepEqual({ ...cfg }, { PORT: 3000, DEBUG: true, DB_URL: 'postgres://localhost/app', RETRIES: 5 });
assert.ok(Object.isFrozen(cfg));
assert.throws(
  () => loadEnv(schema, { PORT: 'abc', DEBUG: 'talvez' }),
  (error) => Array.isArray(error.errors) && error.errors.length === 3,
);
console.log('✔ solução 02');
