/**
 * Exemplo 01 (básico) — Relatório da máquina e do processo.
 * Atenção: em um serviço real, não exponha esses dados publicamente.
 */
import os from 'node:os';

const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MiB`;

console.log('— Máquina (node:os) —');
console.log('SO              :', os.type(), os.release(), `(${os.platform()}/${os.arch()})`);
console.log('CPUs utilizáveis:', os.availableParallelism(), '| modelo:', os.cpus()[0]?.model.trim());
console.log('Memória         :', `${mb(os.freemem())} livres de ${mb(os.totalmem())}`);
console.log('Carga média     :', os.loadavg().map((n) => n.toFixed(2)).join(' / '), '(1/5/15 min)');
console.log('Diretórios      :', { home: os.homedir(), tmp: os.tmpdir() });
console.log('Fim de linha    :', JSON.stringify(os.EOL));
const ipv4 = Object.values(os.networkInterfaces()).flat().filter((i) => i.family === 'IPv4');
console.log('Interfaces IPv4 :', ipv4.map((i) => `${i.address}${i.internal ? ' (interna)' : ''}`).join(', '));

console.log('\n— Processo (process) —');
console.log('PID / PPID      :', process.pid, '/', process.ppid);
console.log('Node / plataforma:', process.version, process.platform);
console.log('Uptime          :', `${process.uptime().toFixed(3)} s`);
const mem = process.memoryUsage();
console.log('Memória         :', Object.fromEntries(Object.entries(mem).map(([k, v]) => [k, mb(v)])));
console.log('Sinal SIGTERM   :', os.constants.signals.SIGTERM);
