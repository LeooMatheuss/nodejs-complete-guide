/**
 * Integrador — NPM: auditor package.json × lockfile    Nível 3/4
 *
 * Enunciado: Implemente `auditProject({ pkg, lock, nvmrc })` que devolve uma
 *   lista ordenada de problemas { level: 'error'|'warning', code, message }.
 *
 * Objetivo: Aplicar SemVer, tipos de dependência e estrutura do lockfile.
 *
 * Requisitos (códigos):
 *   - NOT_INSTALLED (error): dependência declarada sem entrada
 *     "node_modules/<nome>" no lock.
 *   - OUT_OF_RANGE (error): versão instalada não satisfaz o intervalo
 *     (suporte a "^x.y.z", "~x.y.z" e versão exata "x.y.z").
 *   - DUPLICATED (error): mesmo pacote em dependencies e devDependencies.
 *   - UNSAFE_RANGE (warning): intervalo "*" ou "latest".
 *   - ENGINES_MISMATCH (warning): major do .nvmrc (ex.: "22") não satisfaz
 *     engines.node no formato ">=N" (ex.: ">=24").
 *   - Ordenar por level (errors primeiro), depois code, depois message.
 *   - Intervalos não suportados (ex.: ">=1 <2") não geram OUT_OF_RANGE.
 *
 * Restrições:
 *   - Função pura; sem bibliotecas (semver).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: cobertura de todos os códigos e ordenação estável.
 */
import assert from 'node:assert/strict';

export function auditProject({ pkg, lock, nvmrc }) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const pkg = {
  engines: { node: '>=24' },
  dependencies: { express: '^5.1.0', zod: '~3.23.0', pg: '8.12.0', lodash: '*', missing: '^1.0.0', range: '>=1 <2' },
  devDependencies: { lodash: '^4.17.21', eslint: '^9.0.0' },
};
const lock = {
  lockfileVersion: 3,
  packages: {
    '': {},
    'node_modules/express': { version: '5.1.2' },
    'node_modules/zod': { version: '3.24.1' },
    'node_modules/pg': { version: '8.12.0' },
    'node_modules/lodash': { version: '4.17.21' },
    'node_modules/eslint': { version: '8.57.0' },
    'node_modules/range': { version: '1.5.0' },
  },
};
const problems = auditProject({ pkg, lock, nvmrc: '22\n' });
assert.deepEqual(problems.map((p) => `${p.level}:${p.code}`), [
  'error:DUPLICATED',
  'error:NOT_INSTALLED',
  'error:OUT_OF_RANGE',
  'error:OUT_OF_RANGE',
  'warning:ENGINES_MISMATCH',
  'warning:UNSAFE_RANGE',
]);
assert.ok(problems.find((p) => p.code === 'NOT_INSTALLED').message.includes('missing'));
assert.ok(problems.filter((p) => p.code === 'OUT_OF_RANGE').some((p) => p.message.includes('zod')));
assert.ok(problems.filter((p) => p.code === 'OUT_OF_RANGE').some((p) => p.message.includes('eslint')));
assert.deepEqual(auditProject({ pkg: { dependencies: { a: '^1.0.0' } }, lock: { packages: { 'node_modules/a': { version: '1.9.0' } } }, nvmrc: '' }), []);
console.log('✔ integrador de NPM concluído');
