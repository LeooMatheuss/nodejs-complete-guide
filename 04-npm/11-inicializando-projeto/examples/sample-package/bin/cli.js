#!/usr/bin/env node
// Executável declarado em "bin": `npx slugify-pt "Olá Mundo"` → ola-mundo
import { slugify } from '../src/index.js';

const input = process.argv.slice(2).join(' ');
if (!input) {
  console.error('uso: slugify-pt <texto>');
  process.exitCode = 2;
} else {
  console.log(slugify(input));
}
