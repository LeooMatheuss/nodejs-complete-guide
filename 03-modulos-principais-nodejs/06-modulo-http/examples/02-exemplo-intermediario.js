/**
 * Exemplo 02 (intermediário) — Lado cliente: http.request × fetch.
 *
 * Um servidor local de apoio responde em /data (rápido) e /slow (1s).
 * Mostramos:
 *   1. http.request: API de baixo nível baseada em streams/eventos;
 *   2. fetch: API moderna baseada em Promises;
 *   3. timeouts nos dois estilos;
 *   4. Agent com keepAlive reaproveitando a mesma conexão TCP.
 */
import http from 'node:http';

const server = http.createServer((req, res) => {
  const reply = () => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ path: req.url, remotePort: req.socket.remotePort }));
  };
  if (req.url === '/slow') {
    const timer = setTimeout(reply, 1_000);
    res.on('close', () => clearTimeout(timer));
    return;
  }
  reply();
});
await new Promise((resolve) => server.listen(0, resolve));
const base = `http://localhost:${server.address().port}`;

// 1) http.request — você controla o stream da resposta.
function getJson(url, { agent, timeoutMs = 2_000 } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method: 'GET', agent, timeout: timeoutMs }, (res) => {
      if (res.statusCode !== 200) {
        res.resume(); // consome e descarta o corpo para liberar o socket
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))));
      res.on('error', reject);
    });
    // 'timeout' só AVISA; quem encerra a requisição somos nós.
    req.on('timeout', () => req.destroy(new Error(`timeout de ${timeoutMs}ms`)));
    req.on('error', reject);
    req.end(); // envia a requisição (sem corpo)
  });
}

console.log('1) http.request :', await getJson(`${base}/data`));
await getJson(`${base}/slow`, { timeoutMs: 100 }).catch((e) => console.log('   timeout      :', e.message));

// 2) fetch — mesma tarefa, menos código.
const res = await fetch(`${base}/data`);
console.log('2) fetch        :', res.status, await res.json());

// 3) Timeout com fetch: AbortSignal.timeout.
await fetch(`${base}/slow`, { signal: AbortSignal.timeout(100) }).catch((e) => console.log('3) fetch timeout:', e.name));

// 4) keepAlive: as 3 requisições usam a MESMA porta local (mesmo socket TCP).
const agent = new http.Agent({ keepAlive: true, maxSockets: 1 });
const ports = [];
for (let i = 0; i < 3; i++) ports.push((await getJson(`${base}/data`, { agent })).remotePort);
console.log('4) keepAlive    : portas do cliente', ports, ports.every((p) => p === ports[0]) ? '→ conexão reutilizada' : '');
agent.destroy();

server.close();
server.closeAllConnections();
