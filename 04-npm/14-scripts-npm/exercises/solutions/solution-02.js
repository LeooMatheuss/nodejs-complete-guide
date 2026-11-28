/**
 * Solução 02 — Variáveis npm_package_*
 */
import assert from 'node:assert/strict';

const sanitize = (key) => String(key).replace(/[^A-Za-z0-9_]/g, '_');

export function packageEnv(pkg) {
  const env = {};
  function walk(value, prefix) {
    if (value === null || value === undefined) return;
    if (typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) walk(child, `${prefix}_${sanitize(key)}`);
      return;
    }
    env[prefix] = String(value);
  }
  walk(pkg, 'npm_package');
  return env;
}

const env = packageEnv({
  name: '@org/app',
  version: '1.2.0',
  private: true,
  engines: { node: '>=22' },
  keywords: ['api', 'node'],
  scripts: { 'test:unit': 'node --test' },
  config: { port: 8080, empty: null },
});
assert.equal(env.npm_package_name, '@org/app');
assert.equal(env.npm_package_version, '1.2.0');
assert.equal(env.npm_package_private, 'true');
assert.equal(env.npm_package_engines_node, '>=22');
assert.equal(env.npm_package_keywords_1, 'node');
assert.equal(env.npm_package_scripts_test_unit, 'node --test');
assert.equal(env.npm_package_config_port, '8080');
assert.equal('npm_package_config_empty' in env, false);
assert.ok(Object.values(env).every((v) => typeof v === 'string'));
console.log('✔ solução 02');
