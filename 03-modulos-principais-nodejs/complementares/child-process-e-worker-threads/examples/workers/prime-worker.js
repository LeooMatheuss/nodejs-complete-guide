// Worker thread usado pelo exemplo 03: conta números primos em um intervalo.
// Fica ativo recebendo tarefas até ser encerrado pela thread principal.
import { parentPort } from 'node:worker_threads';

export function countPrimes(from, to) {
  let count = 0;
  for (let n = Math.max(2, from); n < to; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) {
      if (n % d === 0) {
        prime = false;
        break;
      }
    }
    if (prime) count++;
  }
  return count;
}

// parentPort só existe quando o arquivo roda como worker.
parentPort?.on('message', ({ from, to }) => {
  try {
    parentPort.postMessage({ result: countPrimes(from, to) });
  } catch (error) {
    parentPort.postMessage({ error: error.message });
  }
});
