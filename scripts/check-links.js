// Verifica links relativos (e âncoras) em todos os arquivos Markdown.
// Links externos (http/https) são verificados por check-external-links.js.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, walk, exists, stripCodeBlocks, headingsOf, printResult } from './lib.js';

const mdFiles = await walk(ROOT, (f) => f.endsWith('.md'));
const errors = [];
const headingCache = new Map();
let checked = 0;

async function headingsFor(absFile) {
  if (!headingCache.has(absFile)) headingCache.set(absFile, headingsOf(await readFile(absFile, 'utf8')));
  return headingCache.get(absFile);
}

for (const rel of mdFiles) {
  const abs = path.join(ROOT, rel);
  const content = stripCodeBlocks(await readFile(abs, 'utf8'));
  for (const [, rawTarget] of content.matchAll(/\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
    if (/^(https?:|mailto:)/i.test(rawTarget)) continue;
    checked++;
    const [targetPath, anchor] = decodeURI(rawTarget).split('#');
    const resolved = targetPath ? path.resolve(path.dirname(abs), targetPath) : abs;
    if (!resolved.startsWith(ROOT)) {
      errors.push(`${rel}: link sai do repositório → ${rawTarget}`);
      continue;
    }
    if (!(await exists(resolved))) {
      errors.push(`${rel}: destino inexistente → ${rawTarget}`);
      continue;
    }
    if (anchor && resolved.endsWith('.md')) {
      const slugs = await headingsFor(resolved);
      if (!slugs.has(anchor.toLowerCase())) errors.push(`${rel}: âncora inexistente → ${rawTarget}`);
    }
  }
}

console.log(`  ${mdFiles.length} arquivos Markdown, ${checked} links relativos verificados`);
process.exitCode = printResult('Links relativos', errors) ? 0 : 1;
