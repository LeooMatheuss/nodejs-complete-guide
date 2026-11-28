/**
 * Solução 01 — Planejando a execução de um script
 */
import assert from 'node:assert/strict';

const quote = (arg) => (/\s/.test(arg) ? `"${arg.replaceAll('"', '\\"')}"` : arg);

export function planScript(scripts, name, args = []) {
  if (!Object.hasOwn(scripts, name)) {
    throw Object.assign(new Error(`script "${name}" não encontrado. Disponíveis: ${Object.keys(scripts).join(', ')}`), {
      code: 'ENOSCRIPT',
    });
  }
  return [`pre${name}`, name, `post${name}`]
    .filter((event) => Object.hasOwn(scripts, event))
    .map((event) => ({
      event,
      command: event === name && args.length ? `${scripts[event]} ${args.map(quote).join(' ')}` : scripts[event],
    }));
}

const scripts = {
  prebuild: 'node clean.js',
  build: 'node build.js',
  postbuild: 'node verify.js',
  test: 'node --test',
  preprebuild: 'echo nunca',
};
assert.deepEqual(planScript(scripts, 'build'), [
  { event: 'prebuild', command: 'node clean.js' },
  { event: 'build', command: 'node build.js' },
  { event: 'postbuild', command: 'node verify.js' },
]);
assert.deepEqual(planScript(scripts, 'test', ['--test-name-pattern', 'users api']), [
  { event: 'test', command: 'node --test --test-name-pattern "users api"' },
]);
assert.throws(() => planScript(scripts, 'deploy'), (e) => e.code === 'ENOSCRIPT' && /build/.test(e.message));
console.log('✔ solução 01');
