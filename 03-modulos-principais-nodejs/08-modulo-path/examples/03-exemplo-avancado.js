/**
 * Exemplo 03 (avançado) — Caminhos seguros para uploads e downloads.
 *
 * 1. safeJoin: impede que o usuário escape do diretório permitido.
 * 2. sanitizeFileName: gera nomes seguros para arquivos enviados.
 * 3. buildStoragePath: organiza arquivos por data (uploads/2026/11/28/...).
 */
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export function safeJoin(baseDir, userPath) {
  const base = path.resolve(baseDir);
  const target = path.resolve(base, userPath);
  const rel = path.relative(base, target);
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`caminho fora do diretório permitido: ${JSON.stringify(userPath)}`);
  }
  return target;
}

/** Mantém só caracteres seguros e preserva a extensão (em minúsculas). */
export function sanitizeFileName(original) {
  const parsed = path.parse(path.basename(original)); // basename descarta diretórios
  // Só aceitamos extensões "comportadas" (.pdf, .jpeg); caso contrário, tudo vira nome.
  const validExt = /^\.[a-z0-9]{1,10}$/i.test(parsed.ext);
  const name = validExt ? parsed.name : parsed.base;
  const safeExt = validExt ? parsed.ext.toLowerCase() : '';
  const safeName =
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // remove acentos
      .replace(/[^a-zA-Z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50) || 'arquivo';
  return `${safeName}${safeExt}`;
}

/** uploads/AAAA/MM/DD/<uuid>-<nome-seguro> — evita colisões e diretórios gigantes. */
export function buildStoragePath(root, originalName, date = new Date()) {
  const [y, m, d] = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()].map((n) => String(n).padStart(2, '0'));
  return path.join(root, y, m, d, `${randomUUID()}-${sanitizeFileName(originalName)}`);
}

const BASE = path.join(import.meta.dirname, 'public');
const attempts = ['relatorio.pdf', 'imagens/logo.png', '../package.json', '../../.env', '/etc/passwd', 'a/../../b', '.', 'ok/../final.txt'];

console.log('— safeJoin —');
for (const input of attempts) {
  try {
    console.log(`✔ ${input.padEnd(18)} → ${path.relative(import.meta.dirname, safeJoin(BASE, input))}`);
  } catch (error) {
    console.log(`✖ ${input.padEnd(18)} → bloqueado`);
  }
}

console.log('\n— sanitizeFileName —');
for (const name of ['Relatório Final (v2).PDF', '../../etc/passwd', 'foto 😀.JPG', '....', 'script.js;rm -rf']) {
  console.log(`${JSON.stringify(name).padEnd(30)} → ${sanitizeFileName(name)}`);
}

console.log('\n— buildStoragePath —');
console.log(path.relative(import.meta.dirname, buildStoragePath(path.join(import.meta.dirname, 'uploads'), 'Nota Fiscal.pdf', new Date('2026-11-28T12:00:00Z'))));
