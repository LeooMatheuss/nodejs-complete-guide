/**
 * Solução 02 — Calculadora HTTP
 */
import assert from 'node:assert/strict';
import express from 'express';

const httpError = (status, message) => Object.assign(new Error(message), { status });

const OPERATIONS = {
  add: (a, b) => a + b,
  sub: (a, b) => a - b,
  mul: (a, b) => a * b,
  div: (a, b) => {
    if (b === 0) throw httpError(422, 'divisão por zero');
    return a / b;
  },
};

function parseNumber(raw, name) {
  if (typeof raw !== 'string' || raw.trim() === '') throw httpError(400, `parâmetro "${name}" é obrigatório`);
  const value = Number(raw);
  if (!Number.isFinite(value)) throw httpError(400, `parâmetro "${name}" deve ser numérico`);
  return value;
}

export function createCalculatorApp() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/calc/:op', (req, res) => {
    const operation = OPERATIONS[req.params.op];
    if (!Object.hasOwn(OPERATIONS, req.params.op)) throw httpError(404, `operação desconhecida: ${req.params.op}`);
    const a = parseNumber(req.query.a, 'a');
    const b = parseNumber(req.query.b, 'b');
    res.json({ op: req.params.op, a, b, result: operation(a, b) });
  });

  app.use((err, req, res, next) => {
    const status = err.status ?? 500;
    res.status(status).json({ error: status < 500 ? err.message : 'erro interno' });
  });
  return app;
}

const server = createCalculatorApp().listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}`;
const get = async (path) => {
  const res = await fetch(base + path);
  return { status: res.status, body: await res.json() };
};
try {
  assert.deepEqual(await get('/calc/add?a=2&b=3'), { status: 200, body: { op: 'add', a: 2, b: 3, result: 5 } });
  assert.deepEqual((await get('/calc/div?a=7&b=2')).body.result, 3.5);
  assert.equal((await get('/calc/mul?a=-1.5&b=4')).body.result, -6);
  assert.equal((await get('/calc/add?a=2')).status, 400);
  assert.equal((await get('/calc/add?a=x&b=1')).status, 400);
  assert.equal((await get('/calc/add?a=&b=1')).status, 400);
  assert.equal((await get('/calc/pow?a=2&b=3')).status, 404);
  assert.deepEqual(await get('/calc/div?a=1&b=0'), { status: 422, body: { error: 'divisão por zero' } });
  console.log('✔ solução 02');
} finally {
  server.close();
  server.closeAllConnections();
}
