/**
 * Exemplo 03 (avançado) — Interoperabilidade entre CommonJS e ES Modules.
 *
 * Entrada:  módulos em ./modules (um .cjs, um .mjs e um .json).
 * Processamento: carrega cada um pelas diferentes estratégias.
 * Saída:    resultado de cada forma de importação.
 */
import { createRequire } from 'node:module';

// 1) ESM importando CJS: module.exports vira o export default.
//    O Node também detecta exports nomeados quando consegue analisar o arquivo.
import legacy, { sum } from './modules/legacy-math.cjs';
console.log('1) import de CJS        :', legacy.loadedAs, '| sum(1,2,3) =', sum(1, 2, 3));

// 2) Import estático de ESM com default + nomeado.
import formatList, { currency } from './modules/modern-format.mjs';
console.log('2) import de ESM        :', formatList(['CJS', 'ESM', 'JSON']), '|', currency(1234.5));

// 3) JSON com import attributes (sintaxe "with", Node ≥ 22; antes era "assert").
import settings from './modules/settings.json' with { type: 'json' };
console.log('3) import de JSON       :', settings.appName, settings.features);

// 4) createRequire: um require() legítimo dentro de ESM.
const require = createRequire(import.meta.url);
const viaRequire = require('./modules/legacy-math.cjs');
console.log('4) createRequire        :', 'average(2,4,9) =', viaRequire.average(2, 4, 9));
console.log('   mesmo objeto em cache?', viaRequire === legacy); // true: cache de módulos compartilhado

// 5) import() dinâmico: carrega sob demanda (ex.: plugin escolhido em runtime).
const pluginName = process.env.FORMAT_PLUGIN ?? 'modern-format.mjs';
const plugin = await import(`./modules/${pluginName}`); // top-level await: só em ESM
console.log('5) import() dinâmico    :', plugin.currency(10, 'en-US', 'USD'));

// 6) Caminhos do módulo atual em ESM (substitutos de __dirname/__filename).
console.log('6) import.meta.dirname  :', import.meta.dirname.split('/').slice(-2).join('/'));
