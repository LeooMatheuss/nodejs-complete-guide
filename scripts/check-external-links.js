// Verifica (opcionalmente) se os links externos citados nos Markdown respondem.
// Requer acesso à internet. Não envia nenhum dado além da própria requisição GET.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, walk, stripCodeBlocks } from './lib.js';

const mdFiles = await walk(ROOT, (f) => f.endsWith('.md'));
const urls = new Map(); // url -> arquivos que a citam

for (const rel of mdFiles) {
  const content = stripCodeBlocks(await readFile(path.join(ROOT, rel), 'utf8'));
  for (const [, url] of content.matchAll(/\((https?:\/\/[^)\s]+)\)/g)) {
    if (url.includes('img.shields.io')) continue;
    if (!urls.has(url)) urls.set(url, new Set());
    urls.get(url).add(rel);
  }
}

const broken = [];
const entries = [...urls.entries()];
const CONCURRENCY = 8;

async function check(url) {
  const opts = { redirect: 'follow', signal: AbortSignal.timeout(15_000), headers: { 'user-agent': 'link-checker/1.0' } };
  try {
    let res = await fetch(url, { ...opts, method: 'HEAD' });
    if (res.status >= 400) res = await fetch(url, { ...opts, method: 'GET' });
    return res.status;
  } catch (e) {
    return e.name === 'TimeoutError' ? 'timeout' : e.cause?.code ?? e.message;
  }
}

for (let i = 0; i < entries.length; i += CONCURRENCY) {
  await Promise.all(
    entries.slice(i, i + CONCURRENCY).map(async ([url, files]) => {
      const status = await check(url);
      if (typeof status !== 'number' || status >= 400) broken.push({ url, status, files: [...files] });
    }),
  );
}

console.log(`  ${entries.length} URLs externas únicas verificadas`);
for (const b of broken) console.error(`  ✖ [${b.status}] ${b.url}\n      em: ${b.files.join(', ')}`);
// Alguns sites bloqueiam clientes automatizados (403/429); por isso falhas aqui
// são reportadas, mas a revisão final deve ser manual.
if (broken.length === 0) console.log('✔ Links externos: OK');
else console.error(`✖ Links externos: ${broken.length} com problema`);
process.exitCode = broken.length ? 1 : 0;
