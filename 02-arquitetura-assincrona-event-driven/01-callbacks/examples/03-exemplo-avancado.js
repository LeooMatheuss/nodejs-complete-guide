/**
 * Exemplo 03 (avançado) — Concorrência limitada com callbacks e promisify.
 *
 * Problema real: buscar dados de N recursos sem abrir todas as conexões de uma
 * vez (respeitando limites de um servidor/API). Aqui simulamos a "busca" com
 * um timer de latência aleatória para o exemplo ser autocontido.
 *
 * Saída: ordem de início/fim, concorrência máxima observada e resultado final
 *        na ORDEM ORIGINAL dos ids (mesmo que terminem fora de ordem).
 */
import { promisify } from 'node:util';

/** Simula uma chamada de rede error-first. O id 13 sempre falha. */
function fetchResource(id, callback) {
  const latency = 20 + Math.floor(Math.random() * 60);
  setTimeout(() => {
    if (id === 13) return callback(new Error(`recurso ${id} indisponível`));
    callback(null, { id, latency });
  }, latency);
}

/**
 * Executa `worker(item, cb)` para cada item com no máximo `limit` em paralelo.
 * Chama `done(err, results)` UMA vez. Em caso de erro, não inicia novas tarefas.
 */
function mapLimit(items, limit, worker, done) {
  const results = new Array(items.length);
  let next = 0;
  let running = 0;
  let finished = 0;
  let failed = false;
  let maxRunning = 0;

  if (items.length === 0) return process.nextTick(done, null, results); // nunca "Zalgo"

  function launch() {
    while (running < limit && next < items.length && !failed) {
      const index = next++;
      running++;
      maxRunning = Math.max(maxRunning, running);
      worker(items[index], (err, value) => {
        running--;
        if (failed) return; // já reportamos um erro; ignora resultados tardios
        if (err) {
          failed = true;
          return done(err);
        }
        results[index] = value; // preserva a ordem original
        if (++finished === items.length) return done(null, results, { maxRunning });
        launch();
      });
    }
  }
  launch();
}

const ids = [1, 2, 3, 4, 5, 6, 7, 8];
mapLimit(ids, 3, fetchResource, (err, results, stats) => {
  if (err) return console.error('falhou:', err.message);
  console.log(`concluído: ${results.length} recursos, concorrência máxima = ${stats.maxRunning}`);
  console.log('ordem preservada:', results.map((r) => r.id).join(','));

  // Erro no meio do lote: done é chamado uma única vez com o erro.
  mapLimit([10, 11, 12, 13, 14], 2, fetchResource, async (err) => {
    console.log('lote com falha →', err.message);

    // util.promisify converte qualquer função error-first em função que retorna Promise.
    const fetchAsync = promisify(fetchResource);
    const one = await fetchAsync(42);
    console.log('via promisify:', one);
  });
});
