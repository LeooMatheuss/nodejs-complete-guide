// Utilitários compartilhados pelos scripts de validação.
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');

const IGNORED_DIRS = new Set(['node_modules', '.git', 'coverage', 'data', 'certs']);

/** Percorre recursivamente o repositório e devolve caminhos relativos. */
export async function walk(dir = ROOT, filter = () => true) {
  const out = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      out.push(...(await walk(full, filter)));
    } else if (filter(full)) {
      out.push(path.relative(ROOT, full));
    }
  }
  return out.sort();
}

export async function exists(relOrAbs) {
  try {
    await stat(path.resolve(ROOT, relOrAbs));
    return true;
  } catch {
    return false;
  }
}

/** Remove blocos de código cercados (```), para não analisar links/títulos dentro deles. */
export function stripCodeBlocks(markdown) {
  return markdown.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '');
}

/** Gera a âncora de um título no mesmo formato aproximado do GitHub. */
export function githubSlug(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

export function headingsOf(markdown) {
  const counts = new Map();
  const slugs = new Set();
  for (const match of stripCodeBlocks(markdown).matchAll(/^#{1,6}\s+(.+?)\s*#*$/gm)) {
    const base = githubSlug(match[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1'));
    const n = counts.get(base) ?? 0;
    counts.set(base, n + 1);
    slugs.add(n === 0 ? base : `${base}-${n}`);
  }
  return slugs;
}

export function printResult(name, errors, warnings = []) {
  for (const w of warnings) console.warn(`  ⚠ ${w}`);
  for (const e of errors) console.error(`  ✖ ${e}`);
  if (errors.length === 0) console.log(`✔ ${name}: OK${warnings.length ? ` (${warnings.length} aviso(s))` : ''}`);
  else console.error(`✖ ${name}: ${errors.length} erro(s)`);
  return errors.length === 0;
}
