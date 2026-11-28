/**
 * Exemplo 01 (básico) — A versão em execução atende ao projeto?
 *
 * Entrada:       .nvmrc e package.json da raiz do repositório.
 * Processamento: compara a versão major exigida com a versão em execução.
 * Saída:         relatório de compatibilidade.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

// import.meta.dirname (Node ≥ 20.11) = diretório deste arquivo.
// Subimos até a raiz do repositório.
const root = path.resolve(import.meta.dirname, '../../..');

const nvmrc = (await readFile(path.join(root, '.nvmrc'), 'utf8')).trim();
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));

const running = process.versions.node; // ex.: "22.11.0"
const runningMajor = Number(running.split('.')[0]);
// Extrai o primeiro número de ">=22.0.0" — suficiente para este exemplo.
// (Para comparação completa de intervalos SemVer, veja o Módulo 04.)
const requiredMajor = Number(pkg.engines.node.match(/\d+/)[0]);

console.log(`.nvmrc pede          : ${nvmrc}`);
console.log(`engines.node pede    : ${pkg.engines.node}`);
console.log(`versão em execução   : ${running}`);
console.log(
  runningMajor >= requiredMajor
    ? '✔ versão compatível com o projeto'
    : `✖ atualize para Node ${requiredMajor} ou superior (ex.: nvm install ${requiredMajor})`,
);
