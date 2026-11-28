/**
 * Exemplo 01 (básico) — De then() para async/await.
 *
 * Fluxo real: ler um arquivo de configuração JSON, validar e devolver.
 * Entrada:  este próprio diretório (cria um JSON temporário).
 * Saída:    configuração carregada e um erro tratado com causa.
 */
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const dir = await mkdtemp(path.join(tmpdir(), 'async-'));
const configPath = path.join(dir, 'config.json');
await writeFile(configPath, JSON.stringify({ port: 3000, db: 'postgres://localhost/app' }));

// Versão com then:
function loadConfigThen(file) {
  return readFile(file, 'utf8')
    .then((text) => JSON.parse(text))
    .then((config) => {
      if (!config.port) throw new Error('port ausente');
      return config;
    });
}

// Mesma lógica com async/await — lida de cima para baixo:
async function loadConfig(file) {
  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch (error) {
    // Adiciona contexto SEM perder o erro original (ES2022: Error.cause).
    throw new Error(`Não foi possível ler a configuração em ${path.basename(file)}`, { cause: error });
  }
  const config = JSON.parse(text);
  if (!config.port) throw new Error('port ausente');
  return config;
}

try {
  console.log('then        :', await loadConfigThen(configPath));
  console.log('async/await :', await loadConfig(configPath));
  await loadConfig(path.join(dir, 'nao-existe.json'));
} catch (error) {
  console.log('erro        :', error.message);
  console.log('causa       :', error.cause.code); // ENOENT preservado
} finally {
  // finally garante a limpeza mesmo em caso de erro.
  await rm(dir, { recursive: true, force: true });
  console.log('limpeza     : diretório temporário removido');
}
