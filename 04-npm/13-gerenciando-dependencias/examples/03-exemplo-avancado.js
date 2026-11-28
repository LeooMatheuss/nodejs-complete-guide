/**
 * Exemplo 03 (avançado) — Plano de manutenção a partir de outdated + audit.
 *
 * Entrada: fixtures com o formato de `npm outdated --json` e `npm audit --json`
 *          (dados FICTÍCIOS para fins didáticos).
 * Saída:   ações priorizadas: segurança primeiro, depois patch/minor em lote,
 *          por fim majors (uma por vez, com leitura do changelog).
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { diff } from './semver-lite.js';

const load = async (name) => JSON.parse(await readFile(path.join(import.meta.dirname, 'fixtures', name), 'utf8'));
const outdated = await load('npm-outdated.json');
const audit = await load('npm-audit.json');

const SEVERITY_ORDER = { critical: 0, high: 1, moderate: 2, low: 3, info: 4 };

console.log('1) Segurança (npm audit):');
const vulns = Object.values(audit.vulnerabilities).sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
for (const v of vulns) {
  const title = v.via.find((x) => typeof x === 'object')?.title ?? '';
  let action;
  if (v.fixAvailable === false) action = 'sem correção: substituir o pacote ou mitigar e documentar o risco';
  else if (v.isDirect) action = `atualizar ${v.name} diretamente`;
  else action = `npm audit fix (ou overrides para "${v.name}" se o intermediário não atualizar)`;
  console.log(`   [${v.severity.toUpperCase().padEnd(8)}] ${v.name.padEnd(16)} ${v.isDirect ? 'direta    ' : 'transitiva'} ${title}`);
  console.log(`              → ${action}`);
}
const { total, ...bySeverity } = audit.metadata.vulnerabilities;
console.log(`   total: ${total}`, bySeverity);

console.log('\n2) Atualizações compatíveis (npm update — um PR):');
const safe = Object.entries(outdated).filter(([, i]) => i.current !== i.wanted);
for (const [name, i] of safe) console.log(`   ${name.padEnd(8)} ${i.current} → ${i.wanted} (${diff(i.current, i.wanted)})`);

console.log('\n3) Majors (um PR por pacote, ler o guia de migração):');
for (const [name, i] of Object.entries(outdated)) {
  if (diff(i.wanted, i.latest) === 'major') console.log(`   ${name.padEnd(8)} ${i.wanted} → ${i.latest}  npm install ${name}@${i.latest.split('.')[0]}`);
}

console.log('\nSugestão de gate no CI: npm audit --audit-level=high (falha com high/critical).');
