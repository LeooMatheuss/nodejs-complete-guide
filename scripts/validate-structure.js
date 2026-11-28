// Verifica se a estrutura obrigatória do repositório existe e se cada
// README de aula contém todas as seções do padrão definido.
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, exists, printResult, stripCodeBlocks } from './lib.js';
import { modules, projects, exerciseAreas, requiredLessonSections, lessonPaths } from './curriculum.js';

const errors = [];
const warnings = [];

const rootFiles = [
  'README.md', 'CONTRIBUTING.md', 'CHANGELOG.md', 'LICENSE', '.gitignore',
  '.editorconfig', 'package.json', 'PROJECT_STATUS.md',
];
for (const f of rootFiles) if (!(await exists(f))) errors.push(`Arquivo raiz ausente: ${f}`);

for (const m of modules) {
  if (!(await exists(`${m.dir}/README.md`))) errors.push(`README ausente no módulo ${m.dir}`);
}

const lessonFiles = ['README.md', 'notes.md', 'exercises/README.md'];
// Exercícios e soluções podem ser .js, .cjs ou .mjs (ex.: exercícios sobre CommonJS).
const lessonScripts = ['exercises/exercise-01', 'exercises/exercise-02', 'exercises/solutions/solution-01', 'exercises/solutions/solution-02'];
const existsAnyExt = async (base) => {
  for (const ext of ['.js', '.cjs', '.mjs']) if (await exists(base + ext)) return true;
  return false;
};

for (const lesson of lessonPaths()) {
  for (const f of lessonFiles) {
    if (!(await exists(`${lesson}/${f}`))) errors.push(`${lesson}: falta ${f}`);
  }
  for (const f of lessonScripts) {
    if (!(await existsAnyExt(`${lesson}/${f}`))) errors.push(`${lesson}: falta ${f}.js`);
  }
  const examplesDir = path.join(ROOT, lesson, 'examples');
  const examples = (await exists(examplesDir)) ? (await readdir(examplesDir)).filter((f) => /\.(c|m)?js$/.test(f)) : [];
  if (examples.length === 0) errors.push(`${lesson}: nenhum exemplo em examples/`);

  if (await exists(`${lesson}/README.md`)) {
    const md = stripCodeBlocks(await readFile(path.join(ROOT, lesson, 'README.md'), 'utf8'));
    const h2 = new Set([...md.matchAll(/^##\s+(?:\d+\.\s*)?(.+?)\s*$/gm)].map((x) => x[1]));
    for (const section of requiredLessonSections) {
      if (!h2.has(section)) errors.push(`${lesson}/README.md: seção ausente "## ${section}"`);
    }
    if (!/^#\s+/m.test(md)) errors.push(`${lesson}/README.md: sem título (#)`);
  }
}

for (const p of projects) {
  for (const f of ['README.md', 'package.json']) if (!(await exists(`${p}/${f}`))) errors.push(`${p}: falta ${f}`);
  if (!(await exists(`${p}/src`))) errors.push(`${p}: falta src/`);
  if (!(await exists(`${p}/test`))) errors.push(`${p}: falta test/`);
}
if (!(await exists('06-projetos-praticos/README.md'))) errors.push('06-projetos-praticos/README.md ausente');

if (!(await exists('07-exercicios/README.md'))) errors.push('07-exercicios/README.md ausente');
for (const a of exerciseAreas) {
  if (!(await exists(`07-exercicios/${a}/README.md`))) errors.push(`07-exercicios/${a}: falta README.md`);
}

for (const f of ['README.md', 'documentacao-oficial.md', 'artigos.md', 'livros.md', 'materiais-complementares.md']) {
  if (!(await exists(`08-referencias/${f}`))) errors.push(`08-referencias: falta ${f}`);
}

try {
  const pkg = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8'));
  for (const k of ['name', 'version', 'scripts', 'engines', 'license']) if (!pkg[k]) errors.push(`package.json sem "${k}"`);
} catch (e) {
  errors.push(`package.json inválido: ${e.message}`);
}

const ok = printResult('Estrutura', errors, warnings);
process.exitCode = ok ? 0 : 1;
