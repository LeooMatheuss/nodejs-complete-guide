// Confere se todo exercício tem enunciado completo e uma solução
// correspondente (mesmo número e mesmas funções exportadas).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, walk, exists, printResult } from './lib.js';
import { requiredExerciseFields } from './curriculum.js';

const errors = [];
const exercises = await walk(ROOT, (f) => /exercise-\d+\.(c|m)?js$/.test(f));

const exportsOf = (src) =>
  new Set([...src.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]));

for (const rel of exercises) {
  const src = await readFile(path.join(ROOT, rel), 'utf8');
  for (const field of requiredExerciseFields) {
    if (!new RegExp(`^\\s*(//|\\*)\\s*${field}\\b[^:\\n]*:`, 'mi').test(src)) errors.push(`${rel}: campo ausente "${field}:"`);
  }
  if (!/N[íi]vel\s*[1-4]/.test(src)) errors.push(`${rel}: nível de dificuldade não informado`);

  const [, num, ext] = rel.match(/exercise-(\d+)\.((?:c|m)?js)$/);
  const solutionRel = path.join(path.dirname(rel), 'solutions', `solution-${num}.${ext}`);
  if (!(await exists(solutionRel))) {
    errors.push(`${rel}: solução ausente (${solutionRel})`);
    continue;
  }
  const solution = await readFile(path.join(ROOT, solutionRel), 'utf8');
  const missing = [...exportsOf(src)].filter((name) => !exportsOf(solution).has(name));
  if (missing.length) errors.push(`${solutionRel}: não exporta ${missing.join(', ')} (exigido pelo exercício)`);
  if (/TODO/.test(solution)) errors.push(`${solutionRel}: contém TODO`);
}

console.log(`  ${exercises.length} exercícios verificados`);
process.exitCode = printResult('Exercícios', errors) ? 0 : 1;
