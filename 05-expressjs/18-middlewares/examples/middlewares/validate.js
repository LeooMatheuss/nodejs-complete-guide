// Validação declarativa de body/params/query. Didático: cobre tipos básicos,
// obrigatoriedade, tamanho, mínimo/máximo, enum e padrão (regex).
// Em produção: zod, ajv (JSON Schema) ou express-validator.
import { AppError } from './errors.js';

function checkField(name, value, rule) {
  if (value === undefined || value === null || value === '') {
    return rule.required ? `${name}: obrigatório` : null;
  }
  switch (rule.type) {
    case 'string':
      if (typeof value !== 'string') return `${name}: deve ser texto`;
      if (rule.min !== undefined && value.trim().length < rule.min) return `${name}: mínimo de ${rule.min} caracteres`;
      if (rule.max !== undefined && value.length > rule.max) return `${name}: máximo de ${rule.max} caracteres`;
      if (rule.pattern && !rule.pattern.test(value)) return `${name}: formato inválido`;
      break;
    case 'number':
    case 'integer': {
      const n = typeof value === 'string' && rule.coerce ? Number(value) : value;
      if (typeof n !== 'number' || !Number.isFinite(n)) return `${name}: deve ser número`;
      if (rule.type === 'integer' && !Number.isInteger(n)) return `${name}: deve ser inteiro`;
      if (rule.min !== undefined && n < rule.min) return `${name}: mínimo ${rule.min}`;
      if (rule.max !== undefined && n > rule.max) return `${name}: máximo ${rule.max}`;
      break;
    }
    case 'boolean':
      if (typeof value !== 'boolean') return `${name}: deve ser boolean`;
      break;
    default:
      throw new TypeError(`tipo de regra desconhecido: ${rule.type}`);
  }
  if (rule.enum && !rule.enum.includes(value)) return `${name}: deve ser um de ${rule.enum.join(', ')}`;
  return null;
}

/**
 * validate({ body: {...}, query: {...}, params: {...} }, { allowUnknown: false })
 * Em caso de erro → AppError 422 com details por campo.
 * Campos `coerce` são convertidos (útil para query/params, que chegam como string).
 */
export function validate(schema, { allowUnknown = false } = {}) {
  return (req, res, next) => {
    const details = [];
    for (const location of ['params', 'query', 'body']) {
      const rules = schema[location];
      if (!rules) continue;
      const source = req[location] ?? {};
      if (!allowUnknown && location === 'body') {
        for (const key of Object.keys(source)) if (!(key in rules)) details.push(`${location}.${key}: campo não permitido`);
      }
      for (const [field, rule] of Object.entries(rules)) {
        const problem = checkField(`${location}.${field}`, source[field], rule);
        if (problem) details.push(problem);
      }
    }
    if (details.length) return next(new AppError(422, 'VALIDATION_FAILED', 'dados inválidos', details));
    // Disponibiliza os valores já convertidos (req.query é somente leitura no Express 5).
    req.valid = {};
    for (const location of ['params', 'query', 'body']) {
      const rules = schema[location];
      if (!rules) continue;
      req.valid[location] = Object.fromEntries(
        Object.entries(rules)
          .filter(([field]) => req[location]?.[field] !== undefined)
          .map(([field, rule]) => [field, rule.coerce ? Number(req[location][field]) : req[location][field]]),
      );
    }
    next();
  };
}
