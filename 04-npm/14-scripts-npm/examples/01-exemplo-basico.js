/**
 * Exemplo 01 (básico) — O ambiente de um script npm.
 *
 * Execute de duas formas e compare:
 *   node examples/01-exemplo-basico.js --verbose
 *   cd examples/demo-project && npm run info -- --verbose
 */
import path from 'node:path';

const viaNpm = Boolean(process.env.npm_lifecycle_event);
console.log('executado via npm?      :', viaNpm ? `sim (script "${process.env.npm_lifecycle_event}")` : 'não — rode com `npm run info` no demo-project');
console.log('npm_package_name        :', process.env.npm_package_name ?? '(indisponível)');
console.log('npm_package_version     :', process.env.npm_package_version ?? '(indisponível)');
console.log('npm_command             :', process.env.npm_command ?? '(indisponível)');
console.log('INIT_CWD                :', process.env.INIT_CWD ?? '(indisponível)');
console.log('argumentos recebidos    :', process.argv.slice(2));

// O npm coloca node_modules/.bin no início do PATH.
const firstPathEntries = (process.env.PATH ?? '').split(path.delimiter).slice(0, 3);
console.log('primeiros itens do PATH :', firstPathEntries.map((p) => (p.includes('node_modules') ? `${p}  ← .bin local` : p)));

const npmVars = Object.keys(process.env).filter((k) => k.startsWith('npm_'));
console.log(`variáveis npm_* (${npmVars.length})  :`, npmVars.slice(0, 8).join(', ') + (npmVars.length > 8 ? ', …' : ''));
